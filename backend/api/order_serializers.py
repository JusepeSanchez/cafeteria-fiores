from datetime import timedelta

from django.utils import timezone
from rest_framework import serializers

from .models import Order, OrderItem


class OrderItemInputSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(min_value=1)
    quantity = serializers.IntegerField(min_value=1, max_value=10)


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    code = serializers.CharField(source="product.code", read_only=True)
    subtotal = serializers.IntegerField(read_only=True)

    class Meta:
        model = OrderItem
        fields = ["product", "product_name", "code", "quantity", "unit_price", "subtotal"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    products = OrderItemInputSerializer(many=True, write_only=True, required=False)
    customer_name = serializers.CharField(source="customer.username", read_only=True)
    customer_id = serializers.IntegerField(read_only=True)

    class Meta:
        model = Order
        fields = ["id", "customer_id", "customer_name", "pickup_at", "note", "status", "total", "created_at", "items", "products"]
        read_only_fields = ["status", "total", "created_at"]

    def validate(self, attrs):
        if self.context["request"].method == "POST":
            products = attrs.get("products", [])
            if not products:
                raise serializers.ValidationError({"products": "Agrega al menos un producto."})
            pickup_at = attrs.get("pickup_at")
            now = timezone.localtime()
            if pickup_at is None or timezone.localtime(pickup_at).date() != now.date():
                raise serializers.ValidationError({"pickup_at": "La hora de retiro debe ser hoy."})
            local_pickup = timezone.localtime(pickup_at)
            if local_pickup.hour < 8 or local_pickup.hour > 18 or (local_pickup.hour == 18 and (local_pickup.minute or local_pickup.second or local_pickup.microsecond)):
                raise serializers.ValidationError({"pickup_at": "El retiro debe ser entre 08:00 y 18:00."})
            if pickup_at < timezone.now() + timedelta(minutes=20):
                raise serializers.ValidationError({"pickup_at": "Solicita el retiro con al menos 20 minutos de anticipación."})
            if sum(item["quantity"] for item in products) > 10:
                raise serializers.ValidationError({"products": "El pedido admite máximo 10 unidades en total."})
            ids = [item["product_id"] for item in products]
            if len(ids) != len(set(ids)):
                raise serializers.ValidationError({"products": "No repitas productos; ajusta su cantidad."})
        return attrs
