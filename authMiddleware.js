
import { verify } from 'jsonwebtoken';

// Middleware 1: Verify JWT and attach user object
export function protect(req, res, next) {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = verify(token, process.env.JWT_SECRET);
            
            // Attach user data to the request: { id: user._id, role: user.role }
            req.user = decoded; 
            
            next();
        } catch (error) {
            console.error('Token verification failed:', error.message);
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
}

// Middleware 2: Check user role (RBAC)
export function checkRole(roles) {
    if (!Array.isArray(roles)) {
        roles = [roles];
    }
    
    return (req, res, next) => {
        // req.user is set by the 'protect' middleware
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ 
                message: `Forbidden. Role must be one of: ${roles.join(', ')}` 
            });
        }
        next();
    };
}