import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  parseStoredAddresses,
  validateAddressInput,
  type AddressInput,
} from "@/lib/addressValidation";

/**
 * Updates one saved address **in place**.
 *
 * Previously the only way to correct an address was delete + re-create, which
 * lost its position in the list and forced the customer to re-select it at
 * checkout. This route rewrites the matching entry and keeps its `id` and
 * ordering, so nothing downstream has to change.
 *
 * IDOR-safe: it only ever reads and writes the authenticated user's own row,
 * and the target address must already exist inside it.
 */
export async function POST(request: Request) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as
      | (AddressInput & { addressId?: unknown })
      | null;
    const addressId = typeof body?.addressId === "string" ? body.addressId : "";
    if (!addressId) {
      return NextResponse.json({ error: "شناسه آدرس الزامی است" }, { status: 400 });
    }

    const validated = validateAddressInput(body ?? {});
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { addresses: true },
    });
    if (!user) {
      return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 });
    }

    const savedAddresses = parseStoredAddresses(user.addresses);
    const index = savedAddresses.findIndex((item) => item.id === addressId);
    if (index === -1) {
      return NextResponse.json({ error: "آدرس مورد نظر یافت نشد" }, { status: 404 });
    }

    // Replace in place: same id, same position — no duplicate is created.
    savedAddresses[index] = { id: addressId, ...validated.value };

    await prisma.user.update({
      where: { id: userId },
      data: { addresses: JSON.stringify(savedAddresses) },
    });

    return NextResponse.json({ success: true, addresses: savedAddresses });
  } catch (error) {
    console.error("Addresses UPDATE API error:", error);
    return NextResponse.json({ error: "Failed to update address" }, { status: 500 });
  }
}
