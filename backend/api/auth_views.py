from rest_framework.generics import RetrieveAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response


class MeView(RetrieveAPIView):
    permission_classes = [IsAuthenticated]

    def retrieve(self, request, *args, **kwargs):
        return Response({"id": request.user.id, "username": request.user.username, "email": request.user.email, "role": request.user.role})
