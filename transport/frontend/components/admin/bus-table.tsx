import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Bus = {
  id: number;
  bus_number: string;
  plate_no: string;
  capacity: number;
  status: string;
  driver?: { name: string };
};

export function BusTable({ buses }: { buses: Bus[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Bus #</TableHead>
          <TableHead>Plate</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Driver</TableHead>
          <TableHead className="text-right">Capacity</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {buses.map((bus) => (
          <TableRow key={bus.id}>
            <TableCell>{bus.bus_number}</TableCell>
            <TableCell>{bus.plate_no}</TableCell>
            <TableCell className="capitalize">{bus.status}</TableCell>
            <TableCell>{bus.driver?.name ?? "Unassigned"}</TableCell>
            <TableCell className="text-right">{bus.capacity}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

