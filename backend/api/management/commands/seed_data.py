from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from api.models import Category, Product


class Command(BaseCommand):
    help = "Carga categorías, productos y usuarios de prueba de Cafetería Fiores."

    def handle(self, *args, **options):
        User = get_user_model()
        categories = {
            "Cafetería": "Café, té y bebidas calientes",
            "Pastelería": "Pasteles y productos dulces",
            "Sandwiches": "Opciones saladas preparadas",
            "Bebidas": "Bebidas frías y jugos",
        }
        records = {}
        for name, description in categories.items():
            records[name], _ = Category.objects.update_or_create(name=name, defaults={"description": description})
        catalog = [
            ("CAF-001", "Espresso", "Café espresso", "Cafetería", 1500, 18),
            ("CAF-002", "Americano", "Espresso con agua", "Cafetería", 1800, 14),
            ("CAF-003", "Cappuccino", "Espresso con leche espumada", "Cafetería", 2500, 12),
            ("CAF-004", "Latte", "Café con leche", "Cafetería", 2600, 10),
            ("CAF-005", "Mocaccino", "Café, leche y chocolate", "Cafetería", 2900, 0),
            ("CAF-006", "Té chai", "Té especiado", "Cafetería", 2300, 9),
            ("CAF-007", "Té verde", "Infusión de té verde", "Cafetería", 1700, 8),
            ("CAF-008", "Chocolate caliente", "Chocolate preparado", "Cafetería", 2400, 6),
            ("CAF-009", "Croissant", "Croissant de mantequilla", "Pastelería", 1900, 15),
            ("CAF-010", "Brownie", "Brownie de chocolate", "Pastelería", 2200, 11),
            ("CAF-011", "Cheesecake", "Porción de cheesecake", "Pastelería", 3500, 7),
            ("CAF-012", "Muffin arándano", "Muffin de arándano", "Pastelería", 2100, 13),
            ("CAF-013", "Galleta avena", "Galleta de avena", "Pastelería", 1200, 20),
            ("CAF-014", "Torta del día", "Porción de torta", "Pastelería", 3800, 4),
            ("CAF-015", "Sándwich ave palta", "Pollo y palta", "Sandwiches", 5200, 8),
            ("CAF-016", "Sándwich vegetariano", "Verduras asadas", "Sandwiches", 4900, 6),
            ("CAF-017", "Sándwich jamón queso", "Jamón y queso", "Sandwiches", 4500, 10),
            ("CAF-018", "Panini caprese", "Tomate, queso y albahaca", "Sandwiches", 5000, 5),
            ("CAF-019", "Jugo naranja", "Jugo natural", "Bebidas", 2500, 12),
            ("CAF-020", "Limonada", "Limonada natural", "Bebidas", 2300, 10),
            ("CAF-021", "Agua mineral", "Agua sin gas 500 ml", "Bebidas", 1200, 16),
            ("CAF-022", "Té helado", "Té helado de limón", "Bebidas", 2000, 9),
        ]
        for code, name, description, category, price, stock in catalog:
            Product.objects.update_or_create(code=code, defaults={"name": name, "description": description, "category": records[category], "price": price, "stock": stock, "available": code != "CAF-014"})
        password = "demo1234"
        for username, role in [("encargado", "encargado"), ("barista", "barista"), ("cliente1", "cliente"), ("cliente2", "cliente")]:
            user, created = User.objects.get_or_create(username=username, defaults={"email": f"{username}@fiores.local", "role": role})
            user.role = role
            if created:
                user.set_password(password)
            user.save()
        self.stdout.write(self.style.SUCCESS("Carga lista: 4 categorías, 22 productos y 4 usuarios de prueba."))
