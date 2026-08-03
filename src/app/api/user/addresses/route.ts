import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  parseStoredAddresses,
  validateAddressInput,
  type AddressInput,
} from "@/lib/addressValidation";

/** Hard cap so the JSON column cannot grow unbounded. */
const MAX_ADDRESSES = 20;

export async function POST(request: Request) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as AddressInput | null;

    // Shared with the update route so create/edit can never diverge.
    const validated = validateAddressInput(body ?? {});
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    // Retrieve current user addresses
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { addresses: true },
    });

    if (!user) {
      return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 });
    }

    const savedAddresses = parseStoredAddresses(user.addresses);
    if (savedAddresses.length >= MAX_ADDRESSES) {
      return NextResponse.json(
        { error: `حداکثر ${MAX_ADDRESSES.toLocaleString("fa-IR")} آدرس می‌توانید ذخیره کنید.` },
        { status: 400 },
      );
    }

    // Add new address
    savedAddresses.push({
      id: `addr_${Date.now()}`,
      ...validated.value,
    });

    // Save back to DB
    await prisma.user.update({
      where: { id: userId },
      data: {
        addresses: JSON.stringify(savedAddresses),
      },
    });

    return NextResponse.json({ success: true, addresses: savedAddresses });
  } catch (error) {
    console.error("Addresses POST API error:", error);
    return NextResponse.json({ error: "Failed to save address" }, { status: 500 });
  }
}
