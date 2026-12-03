import { notFound } from 'next/navigation';
import { findRoom, rooms } from '@/lib/rooms';

export const dynamicParams = false;

export function generateStaticParams() {
  return rooms.map(room => ({ room: room.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ room: string }> }) {
  const room = findRoom((await params).room);
  return room ? { title: room.name + ' | GitGraveyard' } : {};
}

export default async function RoomPage({ params }: { params: Promise<{ room: string }> }) {
  if (!findRoom((await params).room)) notFound();
  return null;
}
