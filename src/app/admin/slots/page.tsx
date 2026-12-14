import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SlotLimitForm } from "@/components/admin/slot-limit-form";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdmin } from "@/lib/auth";
import { slotLabel } from "@/lib/format";
import { getSlots } from "@/lib/slots";

export const metadata: Metadata = { title: "Admin slots" };

export default function AdminSlotsPage({ searchParams }: PageProps<"/admin/slots">) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Slots</h1>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Slots searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Slots({ searchParams }: Pick<PageProps<"/admin/slots">, "searchParams">) {
  const { db } = await requireAdmin("/admin/slots");
  const tomorrow = (await searchParams).day === "tomorrow";
  const { slots, dates } = await getSlots(db);

  return (
    <>
      <nav aria-label="Day" className="flex gap-2">
        {["today", "tomorrow"].map((day) => {
          const current = (day === "tomorrow") === tomorrow;
          return (
            <Button asChild key={day} variant={current ? "default" : "outline"}>
              <Link href={`/admin/slots?day=${day}`} aria-current={current ? "true" : undefined}>
                {day === "today" ? "Today" : "Tomorrow"}
              </Link>
            </Button>
          );
        })}
      </nav>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Time</TableHead>
            <TableHead>Booked</TableHead>
            <TableHead>Limit</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {slots
            .filter((s) => s.date === dates[tomorrow ? 1 : 0])
            .map((s) => {
              const time = slotLabel(s.start_time, s.end_time);
              return (
                <TableRow key={s.id}>
                  <TableCell className="whitespace-normal">
                    {time}
                    {s.booked >= s.capacity && <span className="block text-sm text-destructive">Full</span>}
                  </TableCell>
                  <TableCell>{s.booked}</TableCell>
                  <TableCell>
                    <SlotLimitForm key={`${s.id}-${s.capacity}`} id={s.id} capacity={s.capacity} time={time} />
                  </TableCell>
                </TableRow>
              );
            })}
        </TableBody>
      </Table>
    </>
  );
}
