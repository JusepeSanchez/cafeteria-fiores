from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsStaffRole(BasePermission):
    message = "Solo el encargado puede realizar esta acción."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == "encargado")


class IsOrderOwnerOrStaff(BasePermission):
    def has_object_permission(self, request, view, obj):
        return request.user.role in ("encargado", "barista") or obj.customer_id == request.user.id
