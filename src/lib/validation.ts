import { z } from "zod";

export const loginFormSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").max(72),
  phone: z.string().trim().max(25).optional(),
  role: z.enum(["PLAYER", "OWNER"]),
});

export const turfFormSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters").max(100),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(1500),
  sportType: z.enum(["FOOTBALL", "CRICKET", "BADMINTON", "TENNIS", "BASKETBALL", "PADEL"]),
  address: z.string().trim().min(5, "Address is required").max(200),
  city: z.string().trim().min(2, "City is required").max(80),
  priceDollars: z.coerce
    .number()
    .min(5, "Minimum price is $5/hour")
    .max(2000, "Maximum price is $2,000/hour"),
  openTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:mm format"),
  closeTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:mm format"),
  surfaceType: z.string().trim().min(2, "Surface type is required").max(80),
  capacity: z.coerce.number().int().min(2).max(40),
  amenitiesText: z.string().optional(),
  imageUrl: z.string().trim().url("Enter a valid image URL").optional().or(z.literal("")),
});
