from django.db.models import Q
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Category, Product
from .permissions import IsStaffRole
from .catalog_serializers import CategorySerializer, ProductSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by("name")
    serializer_class = CategorySerializer

    def get_permissions(self):
        return [IsAuthenticated()] if self.action in ("list", "retrieve") else [IsStaffRole()]

    def destroy(self, request, *args, **kwargs):
        category = self.get_object()
        if category.products.exists():
            return Response({"detail": "No se puede eliminar una categoría que tiene productos."}, status=409)
        return super().destroy(request, *args, **kwargs)


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer

    def get_queryset(self):
        queryset = Product.objects.select_related("category").all().order_by("name")
        params = self.request.query_params
        term = params.get("search")
        if term:
            queryset = queryset.filter(Q(name__icontains=term) | Q(code__icontains=term))
        if params.get("category"):
            queryset = queryset.filter(category_id=params["category"])
        if params.get("available") in ("true", "false"):
            queryset = queryset.filter(available=params["available"] == "true")
        return queryset

    def get_permissions(self):
        return [IsAuthenticated()] if self.action in ("list", "retrieve") else [IsStaffRole()]

    def destroy(self, request, *args, **kwargs):
        product = self.get_object()
        if product.orderitem_set.exists():
            return Response({"detail": "No se puede eliminar un producto incluido en pedidos."}, status=409)
        return super().destroy(request, *args, **kwargs)
