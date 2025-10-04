"use server";

import { z } from "zod";
import { db } from "./db";
import { revalidatePath } from "next/cache";

const PinSchema = z.string().length(6, "PIN must be 6 digits.");

export async function superAdminLogin(prevState: any, formData: FormData) {
  const pin = formData.get("pin");

  const validatedPin = PinSchema.safeParse(pin);
  if (!validatedPin.success) {
    return { success: false, message: "Invalid PIN format." };
  }

  await db.read();
  if (db.data.superAdmin.pin === validatedPin.data) {
    return { success: true, message: "Login successful." };
  } else {
    return { success: false, message: "Incorrect PIN." };
  }
}

export async function getAdmins() {
  try {
    await db.read();
    return { success: true, data: db.data.admins };
  } catch (error) {
    return { success: false, error: "Failed to fetch admins." };
  }
}

export async function createAdmin(adminName: string, pin: string) {
  const validatedPin = PinSchema.safeParse(pin);
  if (!validatedPin.success) {
    return { success: false, message: "PIN must be 6 digits." };
  }
  if (!adminName.trim()) {
    return { success: false, message: "Admin name cannot be empty." };
  }

  await db.read();
  const newAdmin = {
    id: new Date().toISOString(),
    adminName: adminName.trim(),
    pin: validatedPin.data,
  };
  db.data.admins.push(newAdmin);
  await db.write();
  revalidatePath("/superadmin");
  return { success: true, message: "Admin created successfully." };
}

export async function updateAdmin(id: string, adminName: string, pin: string) {
    if (!adminName.trim()) {
        return { success: false, message: "Admin name cannot be empty." };
    }
    const updateData: { adminName: string; pin?: string } = { adminName: adminName.trim() };

    if (pin) {
        const validatedPin = PinSchema.safeParse(pin);
        if (!validatedPin.success) {
            return { success: false, message: "If provided, new PIN must be 6 digits." };
        }
        updateData.pin = validatedPin.data;
    }

    await db.read();
    const adminIndex = db.data.admins.findIndex((admin) => admin.id === id);

    if (adminIndex === -1) {
        return { success: false, message: "Admin not found." };
    }

    db.data.admins[adminIndex] = { ...db.data.admins[adminIndex], ...updateData };
    await db.write();

    revalidatePath("/superadmin");
    return { success: true, message: "Admin updated successfully." };
}


export async function deleteAdmin(id: string, superAdminPin: string) {
    const validatedPin = PinSchema.safeParse(superAdminPin);
    if (!validatedPin.success) {
        return { success: false, message: "Super Admin PIN is invalid." };
    }

    await db.read();

    if (db.data.superAdmin.pin !== validatedPin.data) {
        return { success: false, message: "Incorrect Super Admin PIN." };
    }

    const initialLength = db.data.admins.length;
    db.data.admins = db.data.admins.filter((admin) => admin.id !== id);

    if (db.data.admins.length === initialLength) {
        return { success: false, message: "Admin not found." };
    }

    await db.write();
    revalidatePath("/superadmin");
    return { success: true, message: "Admin deleted successfully." };
}

export async function changeSuperAdminPin(newPin: string) {
    const validatedPin = PinSchema.safeParse(newPin);
    if (!validatedPin.success) {
        return { success: false, message: "New PIN must be 6 digits." };
    }

    await db.read();
    db.data.superAdmin.pin = validatedPin.data;
    await db.write();

    return { success: true, message: "Super Admin PIN changed successfully." };
}
