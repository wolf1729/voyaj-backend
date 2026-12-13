import type { Request, Response } from "express";
import * as authService from "./auth.service.js";
import Joi from "joi";

interface RegisterBody {
  idToken: string;
  username: string;
  img?: string;
}

interface LoginBody {
  idToken: string;
}

const register = async (req: Request, res: Response): Promise<void> => {
  const schema = Joi.object<RegisterBody>({
    idToken: Joi.string().required(),
    username: Joi.string().required(),
    img: Joi.string().allow(''),
  });

  const { error } = schema.validate(req.body);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  const { idToken, username, img } = req.body as RegisterBody;

  const decodedToken = await authService.verifyFirebaseToken(idToken);
  const { uid, email } = decodedToken;

  const result = await authService.registerUser({
    uid,
    email,
    username,
    img,
  });

  res.status(201).json({
    success: true,
    ...result,
  });
};

const login = async (req: Request, res: Response): Promise<void> => {
  const schema = Joi.object<LoginBody>({
    idToken: Joi.string().required(),
  });

  const { error } = schema.validate(req.body);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  const { idToken } = req.body as LoginBody;

  const decodedToken = await authService.verifyFirebaseToken(idToken);
  const { uid } = decodedToken;

  const result = await authService.loginUser(uid);

  res.json({
    success: true,
    ...result,
  });
};

export {
  register,
  login,
};
