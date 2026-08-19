import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Clock,
  Briefcase,
  FileText,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Ban,
  Plus,
  Layers,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createBooking,
  subscribeToUserBookings,
  cancelBooking,
  deleteBooking,
  BookingData,
} from '../lib/firebase';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAuth: () => void;
}

const AVAILABLE_SERVICES = [
  {
    id: 'AI Architecture Review',
    name: 'AI Architecture Review',
    desc: 'Deep-dive into agent pipelines, tool routing & schema designs.',
    duration: '45 mins',
  },
  {
    id: 'Agent Integration',
    name: 'Agent Integration',
    desc: 'Integrate SmartTool AI agent controllers with custom APIs.',
    duration: '60 mins',
  },
  {
    id: 'SmartTool Demo & Setup',
    name: 'SmartTool Demo & Setup',
    desc: 'Live walkthrough of tool capabilities and production deployment.',
    duration: '30 mins',
  },
  {
    id: 'Technical Consultation',
    name: 'Technical Consultation',
    desc: 'Expert guidance on full-stack AI applications and Firestore rules.',
    duration: '45 mins',
  },
  {
    id: 'Custom Tool Development',
    name: 'Custom Tool Development',
    desc: 'Design and build custom tool definitions for your agent domain.',
    duration: '60 mins',
  },
];

const TIME_SLOTS = [
  '09:00 AM',
  '10:30 AM',
  '12:00 PM',
  '02:00 PM',
  '03:30 PM',
  '05:00 PM',
];

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  onOpenAuth,
}) => {
  const { user, userProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'new' | 'list'>('new');

  // Form State
  const [service, setService] = useState(AVAILABLE_SERVICES[0].id);
  const [date, setDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // User Bookings State
  const [bookings, setBookings] = useState<BookingData[]>([]);

  useEffect(() => {
    if (!user) {
      setBookings([]);
      return;
    }

    const unsubscribe = subscribeToUserBookings(
      user.uid,
      (userBookings) => {
        setBookings(userBookings);
      },
      (err) => {
        console.error('Failed to subscribe to bookings:', err);
      }
    );

    return () => unsubscribe();
  }, [user]);

  if (!isOpen) return null;

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await createBooking({
        userName: userProfile?.displayName || user.displayName || 'Valued User',
        service,
        date,
        timeSlot,
        notes: notes.trim(),
        status: 'confirmed',
      });

      setSuccessMessage('Appointment booked successfully! Saved to your Firebase account.');
      setNotes('');
      setTimeout(() => {
        setActiveTab('list');
        setSuccessMessage(null);
      }, 1500);
    } catch (err: any) {
      console.error('Booking submission error:', err);
      setError(err.message || 'Failed to book appointment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      await cancelBooking(bookingId);
    } catch (err: any) {
      console.error('Cancel booking error:', err);
      alert('Failed to cancel booking: ' + err.message);
    }
  };

  const handleDeleteBooking = async (bookingId: string) => {
    if (confirm('Are you sure you want to delete this booking record?')) {
      try {
        await deleteBooking(bookingId);
      } catch (err: any) {
        console.error('Delete booking error:', err);
        alert('Failed to delete booking: ' + err.message);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#08090f] border border-white/10 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Appointment Booking & Scheduling
              </h3>
              <p className="text-[10px] text-cyan-400 uppercase tracking-widest font-medium">
                Persisted securely via Google Cloud Firestore
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Status Bar / Tab Navigation */}
        <div className="flex items-center justify-between border-b border-white/10 bg-black/40 px-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('new')}
              className={`flex items-center gap-2 px-3.5 py-3 border-b-2 font-medium text-xs transition cursor-pointer ${
                activeTab === 'new'
                  ? 'border-cyan-400 text-cyan-300 font-semibold'
                  : 'border-transparent text-white/50 hover:text-white'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Book Appointment</span>
            </button>
            <button
              onClick={() => setActiveTab('list')}
              className={`flex items-center gap-2 px-3.5 py-3 border-b-2 font-medium text-xs transition cursor-pointer ${
                activeTab === 'list'
                  ? 'border-cyan-400 text-cyan-300 font-semibold'
                  : 'border-transparent text-white/50 hover:text-white'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>My Bookings</span>
              {bookings.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px] font-mono">
                  {bookings.length}
                </span>
              )}
            </button>
          </div>

          {/* User Sign In Badge */}
          {user ? (
            <div className="flex items-center gap-2 text-xs text-white/60">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="truncate max-w-[120px] font-mono text-[11px]">
                {user.displayName || user.email}
              </span>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium cursor-pointer underline"
            >
              Sign In to Save
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {/* TAB 1: NEW BOOKING FORM */}
          {activeTab === 'new' && (
            <div>
              {!user && (
                <div className="mb-4 p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <UserCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>Please sign up or sign in before confirming your appointment.</span>
                  </div>
                  <button
                    onClick={onOpenAuth}
                    className="px-3 py-1 rounded-lg bg-cyan-500 text-black font-semibold text-[11px] shadow hover:bg-cyan-400 transition cursor-pointer"
                  >
                    Sign In / Sign Up
                  </button>
                </div>
              )}

              {successMessage && (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 flex items-center gap-2 mb-4">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              {error && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 flex items-center gap-2 mb-4">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleBookingSubmit} className="space-y-4">
                {/* Select Service */}
                <div className="space-y-1.5">
                  <label className="block text-white/80 font-medium">Select Consultation Service</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {AVAILABLE_SERVICES.map((srv) => (
                      <div
                        key={srv.id}
                        onClick={() => setService(srv.id)}
                        className={`p-3 rounded-xl border transition cursor-pointer ${
                          service === srv.id
                            ? 'bg-cyan-500/15 border-cyan-500/40 text-white shadow-[0_0_12px_rgba(6,182,212,0.15)]'
                            : 'bg-white/5 border-white/10 text-white/70 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between font-semibold text-xs text-cyan-300 mb-1">
                          <span>{srv.name}</span>
                          <span className="text-[10px] text-white/40 font-mono">{srv.duration}</span>
                        </div>
                        <p className="text-[11px] text-white/50 leading-tight">{srv.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Date & Time Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white/80 font-medium mb-1">Preferred Date</label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 absolute left-3 top-2.5 text-white/30" />
                      <input
                        type="date"
                        value={date}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setDate(e.target.value)}
                        required
                        className="w-full bg-black/50 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-white text-xs focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-white/80 font-medium mb-1">Time Slot</label>
                    <div className="relative">
                      <Clock className="w-4 h-4 absolute left-3 top-2.5 text-white/30" />
                      <select
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        className="w-full bg-black/50 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-white text-xs focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot} className="bg-[#08090f]">
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-white/80 font-medium mb-1">
                    Meeting Context / Requirements (Optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Provide any specific topics, agent tool requirements, or questions..."
                    rows={3}
                    maxLength={500}
                    className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white placeholder:text-white/20 text-xs focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs transition cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.3)] disabled:opacity-50"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{isSubmitting ? 'Saving to Firestore...' : 'Confirm Appointment Booking'}</span>
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: MY BOOKINGS LIST */}
          {activeTab === 'list' && (
            <div className="space-y-3">
              {!user ? (
                <div className="p-8 text-center space-y-3 bg-white/5 border border-white/10 rounded-xl">
                  <UserCheck className="w-8 h-8 text-cyan-400 mx-auto opacity-80" />
                  <p className="text-sm font-semibold text-white">Sign In to View Your Bookings</p>
                  <p className="text-xs text-white/50 max-w-sm mx-auto">
                    Your appointment records are securely stored in your personal Firestore account.
                  </p>
                  <button
                    onClick={onOpenAuth}
                    className="px-4 py-2 rounded-xl bg-cyan-500 text-black font-semibold text-xs hover:bg-cyan-400 transition cursor-pointer shadow"
                  >
                    Sign In Now
                  </button>
                </div>
              ) : bookings.length === 0 ? (
                <div className="p-8 text-center space-y-3 bg-white/5 border border-white/10 rounded-xl">
                  <Calendar className="w-8 h-8 text-cyan-400 mx-auto opacity-70" />
                  <p className="text-sm font-semibold text-white">No Appointments Booked Yet</p>
                  <p className="text-xs text-white/50">
                    Schedule a consultation or review session using the form.
                  </p>
                  <button
                    onClick={() => setActiveTab('new')}
                    className="px-4 py-2 rounded-xl bg-cyan-500 text-black font-semibold text-xs hover:bg-cyan-400 transition cursor-pointer"
                  >
                    Book Your First Appointment
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {bookings.map((b) => (
                    <div
                      key={b.bookingId}
                      className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-500/30 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-white text-xs">
                            {b.service}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-mono border ${
                              b.status === 'confirmed'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : b.status === 'cancelled'
                                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            }`}
                          >
                            {b.status}
                          </span>
                        </div>

                        <div className="flex items-center gap-4 text-[11px] text-white/50 font-mono">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-cyan-400" />
                            {b.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-cyan-400" />
                            {b.timeSlot}
                          </span>
                        </div>

                        {b.notes && (
                          <p className="text-[11px] text-white/40 italic mt-1">
                            "{b.notes}"
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        {b.status === 'confirmed' && (
                          <button
                            onClick={() => handleCancelBooking(b.bookingId)}
                            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-white/60 hover:text-rose-300 border border-white/10 hover:border-rose-500/30 text-[11px] transition cursor-pointer flex items-center gap-1"
                            title="Cancel appointment"
                          >
                            <Ban className="w-3 h-3" />
                            <span>Cancel</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteBooking(b.bookingId)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-rose-400 border border-white/10 transition cursor-pointer"
                          title="Delete booking record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
