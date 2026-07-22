export const authorize = (rolesPermitidos) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ status: "error", message: "No autenticado" });
        }

        // Comparamos el rol del usuario con los permitidos
        if (!rolesPermitidos.includes(req.user.role)) {
            return res.status(403).json({ status: "error", message: "No tenes permisos para realizar esta accion" });
        }

        next();
    };
};