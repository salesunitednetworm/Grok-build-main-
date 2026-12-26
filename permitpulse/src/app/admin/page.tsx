import { AdminDesk } from "@/components/AdminDesk";
import { isSellerAuthenticated, localDemoDeskEnabled, sellerKeyConfigured } from "@/lib/admin-auth";
import { listDesk } from "@/lib/desk";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const unlocked = await isSellerAuthenticated();
  const desk = unlocked ? await listDesk() : null;
  return (
    <AdminDesk
      unlocked={unlocked}
      demoEnabled={localDemoDeskEnabled()}
      keyRequired={sellerKeyConfigured()}
      initialDesk={desk}
    />
  );
}
