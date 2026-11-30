export default {
	rooms: [
		{ id: "a-101", name: "A-101", building: "Engineering Building", floor: 1, capacity: 30, equipment: ["Projector", "Whiteboard", "Audio System"], isBlocked: false, bookings: [{ start: "09:00", end: "10:00" }, { start: "11:30", end: "12:30" }, { start: "14:00", end: "15:30" }, { start: "17:00", end: "18:00" }] },
		{ id: "a-102", name: "A-102", building: "Engineering Building", floor: 1, capacity: 20, equipment: ["Whiteboard"], isBlocked: true, bookings: [{ start: "10:00", end: "11:00" }, { start: "13:00", end: "14:00" }] },
		{ id: "b-201", name: "B-201", building: "Science Building", floor: 2, capacity: 40, equipment: ["Projector", "Video Conferencing", "Smartboard", "Audio System"], isBlocked: false, bookings: [{ start: "08:30", end: "09:30" }, { start: "16:00", end: "17:00" }] },
		{ id: "c-305", name: "C-305", building: "Library Building", floor: 3, capacity: 12, equipment: ["Whiteboard", "Video Conferencing"], isBlocked: false, bookings: [{ start: "10:00", end: "11:30" }, { start: "15:00", end: "16:00" }] },
		{ id: "d-110", name: "D-110", building: "Business Building", floor: 1, capacity: 50, equipment: ["Projector", "Audio System", "Video Conferencing"], isBlocked: false, bookings: [{ start: "09:00", end: "10:30" }, { start: "13:00", end: "14:30" }, { start: "16:00", end: "17:30" }] }
	],

	getFilteredRooms() {
		const rawCap = String(InputCapacity.text || "").trim();
		const minCap = rawCap === "" ? 0 : Number(rawCap);
		if (rawCap !== "" && (Number.isNaN(minCap) || minCap < 1)) return [];
		const reqEquip = MultiSelectEquip.selectedOptionValues || [];
		return RoomLogic.rooms.filter(r => !r.isBlocked && r.capacity >= minCap && reqEquip.every(eq => r.equipment.includes(eq)));
	},

	checkAvailability() {
		const toMin = (val) => {
			const s = String(val || "").trim();
			const p = s.split(":");
			if (p.length !== 2 || p[0].length !== 2 || p[1].length !== 2) return null;
			const h = Number(p[0]);
			const m = Number(p[1]);
			if (Number.isNaN(h) || Number.isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
			return h * 60 + m;
		};

		const room = RoomLogic.rooms.find(r => r.id === SelectRoom.selectedOptionValue);
		if (!room) return { status: "Unavailable", reason: "Please select a room." };
		if (room.isBlocked) return { status: "Unavailable", reason: "Room is blocked." };

		const sRaw = String(InputStart.text || "").trim();
		const eRaw = String(InputEnd.text || "").trim();
		if (!sRaw || !eRaw) return { status: "Unavailable", reason: "Please enter both start and end times." };

		const sMin = toMin(sRaw);
		const eMin = toMin(eRaw);
		const nMin = toMin(InputNow.text || "08:00");

		if (sMin === null || eMin === null || nMin === null) return { status: "Unavailable", reason: "Invalid time format (use HH:MM)." };
		if (sMin < nMin) return { status: "Unavailable", reason: "Start time cannot be in the past." };
		if (eMin <= sMin) return { status: "Unavailable", reason: "End time must be after start time." };
		if (eMin - sMin > 120) return { status: "Unavailable", reason: "Duration exceeds 120-minute limit." };

		const conflict = room.bookings.find(b => sMin < toMin(b.end) && eMin > toMin(b.start));
		if (conflict) return { status: "Unavailable", reason: `Overlaps with existing booking (${conflict.start}–${conflict.end}).` };

		return { status: "Available", reason: "Time slot is valid and available." };
	}
}