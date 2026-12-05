from django.contrib.auth.models import AbstractUser
from django.core.validators import MaxValueValidator, MinValueValidator, RegexValidator
from django.db import models


class User(AbstractUser):
    CLIENT = "cliente"
    STAFF = "encargado"
    BARISTA = "barista"
    ROLE_CHOICES = [(CLIENT, "Cliente"), (STAFF, "Encargado"), (BARISTA, "Barista")]
    role = models.CharField(max_length=12, choices=ROLE_CHOICES, default=CLIENT)


class Category(models.Model):
    name = models.CharField(max_length=80, unique=True)
    description = models.CharField(max_length=240, blank=True)

    def __str__(self):
        return self.name


class Product(models.Model):
    code = models.CharField(max_length=7, unique=True, validators=[RegexValidator(r"^CAF-\d{3}$", "Use el formato CAF-000.")])
    name = models.CharField(max_length=120)
    description = models.CharField(max_length=300, blank=True)
    category = models.ForeignKey(Category, related_name="products", on_delete=models.PROTECT)
    price = models.PositiveIntegerField(validators=[MinValueValidator(100), MaxValueValidator(20000)])
    stock = models.PositiveIntegerField(validators=[MinValueValidator(0)])
    available = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.code} · {self.name}"


class Order(models.Model):
    PENDING = "pendiente"
    PREPARING = "en_preparacion"
    READY = "listo"
    DELIVERED = "entregado"
    CANCELLED = "cancelado"
    STATUS_CHOICES = [(PENDING, "Pendiente"), (PREPARING, "En preparación"), (READY, "Listo"), (DELIVERED, "Entregado"), (CANCELLED, "Cancelado")]
    customer = models.ForeignKey(User, related_name="orders", on_delete=models.PROTECT)
    pickup_at = models.DateTimeField()
    note = models.CharField(max_length=300, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=PENDING)
    total = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Pedido #{self.pk} · {self.customer.username}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(10)])
    unit_price = models.PositiveIntegerField()

    @property
    def subtotal(self):
        return self.quantity * self.unit_price
