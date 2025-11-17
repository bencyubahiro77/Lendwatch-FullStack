from fastapi.openapi.utils import get_openapi

PUBLIC_ROUTES = [
    "/user/register",
    "/auth/req-login-otp",
    "/auth/login",
    "/auth/req-pass-reset-otp",
    "/auth/verify-reset-otp",
    "/auth/reset-password",
    "/health",
    "/",
]

def setup_openapi(app):

    def custom_openapi():
        if app.openapi_schema:
            return app.openapi_schema

        schema = get_openapi(
            title="Lend Watch APIs",
            version="1.0.0",
            description="API documentation",
            routes=app.routes,
        )

        schema["components"]["securitySchemes"] = {
            "BearerAuth": {
                "type": "http",
                "scheme": "bearer",
                "bearerFormat": "JWT",
            }
        }

        # Add auth by default except public routes
        for path, ops in schema["paths"].items():
            if path not in PUBLIC_ROUTES:
                for method in ops.values():
                    method.setdefault("security", [{"BearerAuth": []}])

        app.openapi_schema = schema
        return schema

    app.openapi = custom_openapi
