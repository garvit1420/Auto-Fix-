from urllib.parse import parse_qs

from channels.db import database_sync_to_async
from channels.middleware import BaseMiddleware
from django.contrib.auth.models import AnonymousUser
from rest_framework_simplejwt.exceptions import TokenError

# Channels' built-in AuthMiddlewareStack only authenticates via the Django
# session cookie. This SPA is JWT-only (no session cookie is ever set), so a
# WebSocket connection needs its own auth path: the access token is passed as
# a `?token=` query param and validated the same way DRF validates it on
# every REST request.


@database_sync_to_async
def _get_user_from_token(token):
    from rest_framework_simplejwt.tokens import AccessToken

    from apps.authentication.models import User

    try:
        validated = AccessToken(token)
        return User.objects.get(pk=validated["user_id"])
    except (TokenError, User.DoesNotExist, KeyError):
        return AnonymousUser()


class JWTAuthMiddleware(BaseMiddleware):
    async def __call__(self, scope, receive, send):
        query_string = scope.get("query_string", b"").decode()
        token = parse_qs(query_string).get("token", [None])[0]
        scope["user"] = await _get_user_from_token(token) if token else AnonymousUser()
        return await super().__call__(scope, receive, send)


def JWTAuthMiddlewareStack(inner):
    return JWTAuthMiddleware(inner)
