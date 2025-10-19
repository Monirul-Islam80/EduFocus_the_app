import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  routines: [],
};

const routineSlice = createSlice({
  name: "routine",
  initialState,
  reducers: {
    setRoutines: (state, action) => {
      state.routines = action.payload;
    },
    addRoutine: (state, action) => {
      state.routines.push(action.payload);
    },
    updateDayRoutine: (state, action) => {
      const { routineId, day, entry } = action.payload;
      const routine = state.routines.find((r) => r.id === routineId);
      if (routine) routine[day].push(entry);
    },
    cancelClass: (state, action) => {
      const { routineId, day, title } = action.payload;
      const routine = state.routines.find((r) => r.id === routineId);
      if (routine) {
        const cls = routine[day].find((c) => c.title === title);
        if (cls) cls.canceled = true;
      }
    },
  },
});

export const { setRoutines, addRoutine, updateDayRoutine, cancelClass } =
  routineSlice.actions;
export default routineSlice.reducer;
