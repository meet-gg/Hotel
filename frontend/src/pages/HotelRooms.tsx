import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { hotelsApi } from '../api/hotels';
import { PageLayout } from '../components/layout/PageLayout';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../hooks/useAuth';
import type { HotelDetail, Room } from '../types';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const initialForm = {
  roomNumber: '',
  roomType: '',
  pricePerNight: '',
  maxOccupancy: '',
};

export default function HotelRooms() {
  const { hotelId } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const [hotel, setHotel] = useState<HotelDetail | null>(null);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(() =>
    location.state && typeof location.state === 'object' && 'hotelCreated' in location.state
      ? `Hotel ${'hotelName' in location.state && typeof location.state.hotelName === 'string' ? location.state.hotelName : 'created'} is ready. Add your first room below.`
      : '',
  );
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [editForm, setEditForm] = useState(initialForm);
  const [updatingRoom, setUpdatingRoom] = useState(false);
  const [deletingRoomId, setDeletingRoomId] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    const fetchHotel = async () => {
      if (!hotelId) {
        setError('Hotel not found.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const response = await hotelsApi.getById(hotelId);

        if (!response.data.success) {
          throw new Error(response.data.error ?? 'Unable to load hotel rooms.');
        }

        if (isActive) {
          setHotel(response.data.data);
        }
      } catch (requestError) {
        if (isActive) {
          setError(getApiErrorMessage(requestError, 'Unable to load hotel rooms right now.'));
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchHotel();

    return () => {
      isActive = false;
    };
  }, [hotelId]);

  const refreshHotel = async () => {
    if (!hotelId) {
      return;
    }

    try {
      const response = await hotelsApi.getById(hotelId);

      if (response.data.success) {
        setHotel(response.data.data);
      }
    } catch (refreshError) {
      setError(getApiErrorMessage(refreshError, 'Room added, but the room list could not refresh.'));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!hotelId) {
      setError('Hotel not found.');
      return;
    }

    if (!hotel || hotel.ownerId !== user?.id) {
      setError('You can only manage rooms for hotels you own.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await hotelsApi.createRoom(hotelId, {
        roomNumber: form.roomNumber.trim(),
        roomType: form.roomType.trim(),
        pricePerNight: Number(form.pricePerNight),
        maxOccupancy: Number(form.maxOccupancy),
      });

      if (!response.data.success) {
        throw new Error(response.data.error ?? 'Unable to create room.');
      }

      setForm(initialForm);
      setSuccess('Room added successfully.');
      await refreshHotel();
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, 'Unable to create room right now.'));
    } finally {
      setSaving(false);
    }
  };

  const openEditRoom = (room: Room) => {
    setEditingRoom(room);
    setEditForm({
      roomNumber: room.roomNumber,
      roomType: room.roomType,
      pricePerNight: String(room.pricePerNight),
      maxOccupancy: String(room.maxOccupancy),
    });
    setError('');
  };

  const closeEditRoom = () => {
    setEditingRoom(null);
    setEditForm(initialForm);
  };

  const handleUpdateRoom = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!hotelId || !editingRoom) {
      return;
    }

    setUpdatingRoom(true);
    setError('');

    try {
      const response = await hotelsApi.updateRoom(hotelId, editingRoom.id, {
        roomNumber: editForm.roomNumber.trim(),
        roomType: editForm.roomType.trim(),
        pricePerNight: Number(editForm.pricePerNight),
        maxOccupancy: Number(editForm.maxOccupancy),
      });

      if (!response.data.success) {
        throw new Error(response.data.error ?? 'Unable to update room.');
      }

      setSuccess(`Room ${response.data.data.roomNumber} updated successfully.`);
      closeEditRoom();
      await refreshHotel();
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, 'Unable to update room right now.'));
    } finally {
      setUpdatingRoom(false);
    }
  };

  const handleDeleteRoom = async (room: Room) => {
    if (!hotelId || !window.confirm(`Delete room ${room.roomNumber}?`)) {
      return;
    }

    setDeletingRoomId(room.id);
    setError('');

    try {
      const response = await hotelsApi.deleteRoom(hotelId, room.id);

      if (!response.data.success) {
        throw new Error(response.data.error ?? 'Unable to delete room.');
      }

      setSuccess(`Room ${room.roomNumber} deleted successfully.`);
      await refreshHotel();
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, 'Unable to delete room right now.'));
    } finally {
      setDeletingRoomId(null);
    }
  };

  return (
    <PageLayout wide>
      {loading ? (
        <div className="grid place-items-center min-h-[200px]">
          <Spinner size="lg" />
        </div>
      ) : null}

      {error ? <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-red-500/[0.15] bg-red-500/[0.05] text-red-300">{error}</div> : null}
      {success ? <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-emerald-500/[0.15] bg-emerald-500/[0.05] text-emerald-300">{success}</div> : null}

      {!loading && hotel ? (
        <>
          <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6 md:p-8 lg:px-10 lg:py-10">
            <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Room inventory</p>
            <h1 className="font-serif text-sand-50 font-medium leading-tight text-3xl md:text-4xl lg:text-5xl">{hotel.name}</h1>
            <p className="mt-3 text-sand-300 leading-relaxed max-w-[52ch]">
              Publish new room configurations and monitor the live inventory list below.
            </p>
          </section>

          {hotel.ownerId !== user?.id ? (
            <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6">
              <div className="text-center py-12 px-6 rounded-2xl border border-dashed border-white/[0.06] bg-white/[0.01]">
                <h2 className="mb-2 font-serif text-xl text-sand-200 font-medium">This hotel belongs to another owner.</h2>
                <p className="text-sm text-sand-400">Select one of your own properties to manage room inventory.</p>
              </div>
            </section>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6">
                <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Current rooms</p>
                    <h2 className="font-serif text-2xl text-sand-50 font-medium leading-tight">Published inventory</h2>
                  </div>
                </div>

                {hotel.rooms.length === 0 ? (
                  <div className="text-center py-12 px-6 rounded-2xl border border-dashed border-white/[0.06] bg-white/[0.01]">
                    <h2 className="mb-2 font-serif text-xl text-sand-200 font-medium">No rooms published yet.</h2>
                    <p className="text-sm text-sand-400">Add your first room using the form beside this panel.</p>
                  </div>
                ) : (
                  <div className="grid gap-5 grid-cols-1">
                    {hotel.rooms.map((room) => (
                      <article className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] grid gap-3 p-5" key={room.id}>
                        <p className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">Room {room.roomNumber}</p>
                        <h3 className="font-serif text-lg text-sand-50 font-semibold">{room.roomType}</h3>
                        <div className="grid gap-0.5 text-sm text-sand-300">
                          <span>{currency.format(room.pricePerNight)} / night</span>
                          <span>Up to {room.maxOccupancy} guests</span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3 max-md:flex-col max-md:items-start">
                          <Button type="button" variant="ghost" size="sm" onClick={() => openEditRoom(room)}>
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            loading={deletingRoomId === room.id}
                            onClick={() => handleDeleteRoom(room)}
                          >
                            Delete
                          </Button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6">
                <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Add room</p>
                    <h2 className="font-serif text-2xl text-sand-50 font-medium leading-tight">Publish new inventory</h2>
                  </div>
                </div>

                <form className="grid gap-4" onSubmit={handleSubmit}>
                  <Input
                    label="Room number"
                    name="roomNumber"
                    required
                    value={form.roomNumber}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, roomNumber: event.target.value }))
                    }
                  />
                  <Input
                    label="Room type"
                    name="roomType"
                    required
                    value={form.roomType}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, roomType: event.target.value }))
                    }
                  />
                  <Input
                    label="Price per night"
                    name="pricePerNight"
                    type="number"
                    min="0"
                    required
                    value={form.pricePerNight}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, pricePerNight: event.target.value }))
                    }
                  />
                  <Input
                    label="Max occupancy"
                    name="maxOccupancy"
                    type="number"
                    min="1"
                    required
                    value={form.maxOccupancy}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, maxOccupancy: event.target.value }))
                    }
                  />

                  <Button type="submit" loading={saving}>
                    Add Room
                  </Button>
                </form>
              </section>
            </div>
          )}
        </>
      ) : null}

      <Modal open={Boolean(editingRoom)} onClose={closeEditRoom} title={editingRoom ? `Edit Room ${editingRoom.roomNumber}` : 'Edit room'}>
        {editingRoom ? (
          <form className="grid gap-4" onSubmit={handleUpdateRoom}>
            <Input
              label="Room number"
              name="edit-room-number"
              required
              value={editForm.roomNumber}
              onChange={(event) => setEditForm((current) => ({ ...current, roomNumber: event.target.value }))}
            />
            <Input
              label="Room type"
              name="edit-room-type"
              required
              value={editForm.roomType}
              onChange={(event) => setEditForm((current) => ({ ...current, roomType: event.target.value }))}
            />
            <Input
              label="Price per night"
              name="edit-price"
              type="number"
              min="0"
              required
              value={editForm.pricePerNight}
              onChange={(event) => setEditForm((current) => ({ ...current, pricePerNight: event.target.value }))}
            />
            <Input
              label="Max occupancy"
              name="edit-max-occupancy"
              type="number"
              min="1"
              required
              value={editForm.maxOccupancy}
              onChange={(event) => setEditForm((current) => ({ ...current, maxOccupancy: event.target.value }))}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 max-md:flex-col max-md:items-start">
              <Button type="button" variant="ghost" onClick={closeEditRoom}>
                Cancel
              </Button>
              <Button type="submit" loading={updatingRoom}>
                Save Room
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>
    </PageLayout>
  );
}
