from django.db import transaction
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Order, OrderItem, Product
from .order_serializers import OrderSerializer
from .permissions import IsOrderOwnerOrStaff


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        queryset = Order.objects.select_related("customer").prefetch_related("items__product")
        visible = queryset if self.request.user.role in ("encargado", "barista") else queryset.filter(customer=self.request.user)
        if self.request.query_params.get("status"):
            visible = visible.filter(status=self.request.query_params["status"])
        if self.request.query_params.get("date"):
            visible = visible.filter(pickup_at__date=self.request.query_params["date"])
        return visible

    def get_permissions(self):
        if self.action in ("list", "retrieve", "create", "partial_update", "destroy"):
            return [IsAuthenticated(), IsOrderOwnerOrStaff()]
        return [IsAuthenticated()]

    def create(self, request, *args, **kwargs):
        if request.user.role != "cliente":
            raise PermissionDenied("Solo los clientes pueden crear pedidos.")
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            order = Order.objects.create(customer=request.user, pickup_at=serializer.validated_data["pickup_at"], note=serializer.validated_data.get("note", ""))
            total = 0
            for item in serializer.validated_data["products"]:
                try:
                    product = Product.objects.select_for_update().get(pk=item["product_id"], available=True)
                except Product.DoesNotExist:
                    raise ValidationError({"products": f"El producto {item['product_id']} no existe o no está disponible."})
                quantity = item["quantity"]
                if product.stock < quantity:
                    raise ValidationError({"products": f"Stock insuficiente para {product.name}."})
                product.stock -= quantity
                product.save(update_fields=["stock"])
                OrderItem.objects.create(order=order, product=product, quantity=quantity, unit_price=product.price)
                total += quantity * product.price
            order.total = total
            order.save(update_fields=["total"])
        return Response(self.get_serializer(order).data, status=status.HTTP_201_CREATED)

    def partial_update(self, request, *args, **kwargs):
        raise PermissionDenied("Usa la acción de cancelar para anular un pedido.")

    @action(detail=True, methods=["post"])
    @transaction.atomic
    def cancel(self, request, pk=None):
        order = self.get_object()
        if request.user.role != "cliente" or order.customer_id != request.user.id:
            raise PermissionDenied("Solo puedes cancelar tus propios pedidos.")
        if order.status != Order.PENDING:
            raise ValidationError({"status": "Solo se pueden cancelar pedidos pendientes."})
        for item in order.items.select_related("product").all():
            product = Product.objects.select_for_update().get(pk=item.product_id)
            product.stock += item.quantity
            product.save(update_fields=["stock"])
        order.status = Order.CANCELLED
        order.save(update_fields=["status"])
        return Response(self.get_serializer(order).data)

    def destroy(self, request, *args, **kwargs):
        raise PermissionDenied("Usa la acción de cancelar para anular un pedido pendiente.")

    def update(self, request, *args, **kwargs):
        raise PermissionDenied("Usa la acción de avance de estado del encargado.")

    @action(detail=True, methods=["post"])
    @transaction.atomic
    def advance(self, request, pk=None):
        if request.user.role not in ("encargado", "barista"):
            raise PermissionDenied("Solo el encargado o el barista pueden avanzar pedidos.")
        order = self.get_object()
        progression = [Order.PENDING, Order.PREPARING, Order.READY, Order.DELIVERED]
        if order.status not in progression:
            raise ValidationError({"status": "El pedido no puede avanzar desde su estado actual."})
        current = progression.index(order.status)
        if current >= len(progression) - 1:
            raise ValidationError({"status": "El pedido ya está entregado."})
        order.status = progression[current + 1]
        order.save(update_fields=["status"])
        return Response(self.get_serializer(order).data)
