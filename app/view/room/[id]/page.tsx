// This file is deprecated - redirecting to new route structure
import { redirect } from "next/navigation";

interface Props {
  params: { id: string };
}

export default function OldRoomRoute({ params }: Props) {
  redirect(`/rooms/${params.id}`);
}
