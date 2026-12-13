import type { NextFunction, Request, Response } from "express";
import { sendWaitlistConfirmation } from "../../utils/emailService.js";
import { errorMessage } from "../../utils/errors.js";
import Joi from "joi";
import * as waitlistService from "./waitlist.service.js";

interface JoinBody {
  email: string;
  destination?: string;
}

const joinSchema = Joi.object<JoinBody>({
  email: Joi.string().trim().lowercase().max(254).email({ tlds: { allow: false } }).required(),
  destination: Joi.string().trim().max(100).allow(''),
});

/**
 * @desc    Add email to waitlist. An email that is already on the list also counts as
 *          success and gets the same response, so the endpoint does not show who has joined.
 * @route   POST /api/v1/waitlist
 * @body    { email: string, destination?: string }
 * @access  Public
 */
const joinWaitlist = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const { error: validationError, value } = joinSchema.validate(req.body ?? {}, {
    stripUnknown: true,
  });

  if (validationError) {
    res.status(400).json({
      success: false,
      message: validationError.details[0].message,
    });
    return;
  }

  try {
    const { entry, created } = await waitlistService.addToWaitlist(value.email, value.destination || undefined);
    if (created) {
      try {
        await sendWaitlistConfirmation(entry);
      } catch (error) {
        // Keep the signup even if the email provider is unavailable.
        console.error("Waitlist confirmation failed", entry._id, errorMessage(error));
      }
    }

    res.status(200).json({
      success: true,
      message: 'You are on the waitlist.',
    });
  } catch (error) {
    next(error);
  }
};

export {
  joinWaitlist,
};
