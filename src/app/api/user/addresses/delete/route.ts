import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { parseStoredAddresses } from "@/lib/addressValidation";

export async function POST(request: Request) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { addressId } = (await request.json()) as { addressId?: string };

    if (!addressId) {
      return NextResponse.json({ error: "شناسه آدرس الزامی است" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { addresses: true },
    });

    if (!user) {
      return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 });
    }

    // Filter out the requested address to delete (IDOR protection: can only delete from own user row!)
    const savedAddresses = parseStoredAddresses(user.addresses);
    const updatedAddresses = savedAddresses.filter((a) => a.id !== addressId);

    await prisma.user.update({
      where: { id: userId },
      data: {
        addresses: JSON.stringify(updatedAddresses),
      },
    });

    return NextResponse.json({ success: true, addresses: updatedAddresses });
  } catch (error) {
    console.error("Addresses DELETE API error:", error);
    return NextResponse.json({ error: "Failed to delete address" }, { status: 500 });
  }
}
