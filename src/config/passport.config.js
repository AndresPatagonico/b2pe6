import passport from 'passport';
import local from 'passport-local';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import { userModel } from '../models/User.js';
import { createHash, isValidPassword } from '../utils/hash.js';
import { config } from './config.js';

const LocalStrategy = local.Strategy;

const cookieExtractor = (req) => {
  let token = null;
  if (req && req.cookies) {
    token = req.cookies.currentUser;
  }
  return token;
};

const initializePassport = () => {
  passport.use('register', new LocalStrategy(
    { passReqToCallback: true, usernameField: 'email' },
    async (req, email, password, done) => {
      try {
        // Solo extraemos nombre y apellido, ignoramos el rol del body
        const { first_name, last_name } = req.body;

        if (!first_name || !last_name || !email || !password) {
          return done(null, false, { message: 'Todos los campos son obligatorios' });
        }

        const normalizedEmail = email.toLowerCase();
        const exists = await userModel.findOne({ email: normalizedEmail });
        if (exists) {
          return done(null, false, { message: 'El usuario ya existe' });
        }

        const hashedPassword = createHash(password);
        const newUser = await userModel.create({
          first_name,
          last_name,
          email: normalizedEmail,
          password: hashedPassword,
          role: 'user' // Forzamos el rol 'user' por seguridad
        });

        return done(null, newUser);
      } catch (error) {
        return done(error);
      }
    }
  ));

  passport.use('login', new LocalStrategy(
    { usernameField: 'email' },
    async (email, password, done) => {
      try {
        const normalizedEmail = email.toLowerCase();
        const user = await userModel.findOne({ email: normalizedEmail });

        if (!user || !isValidPassword(user, password)) {
          return done(null, false, { message: 'Credenciales inválidas' });
        }

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }
  ));

  passport.use('current', new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromExtractors([cookieExtractor]),
      secretOrKey: config.jwt.secret
    },
    async (jwtPayload, done) => {
      try {
        return done(null, jwtPayload);
      } catch (error) {
        return done(error);
      }
    }
  ));
};

export default initializePassport;