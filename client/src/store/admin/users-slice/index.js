import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  isLoading: false,
  userList: [],
  analytics: null,
};

export const fetchAllUsers = createAsyncThunk(
  "adminUsers/fetchAllUsers",
  async () => {
    const response = await axios.get("/api/admin/users/get", {
      withCredentials: true,
    });
    return response.data;
  }
);

export const updateUserRole = createAsyncThunk(
  "adminUsers/updateUserRole",
  async ({ id, role }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `/api/admin/users/update-role/${id}`,
        { role },
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: "Failed to update role",
        }
      );
    }
  }
);

export const deleteUserAccount = createAsyncThunk(
  "adminUsers/deleteUserAccount",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.delete(`/api/admin/users/delete/${id}`, {
        withCredentials: true,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: "Failed to delete user",
        }
      );
    }
  }
);

export const fetchSalesAnalytics = createAsyncThunk(
  "adminUsers/fetchSalesAnalytics",
  async () => {
    const response = await axios.get("/api/admin/users/analytics", {
      withCredentials: true,
    });
    return response.data;
  }
);

const adminUsersSlice = createSlice({
  name: "adminUsers",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllUsers.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAllUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.userList = action.payload?.data || [];
      })
      .addCase(fetchAllUsers.rejected, (state) => {
        state.isLoading = false;
        state.userList = [];
      })
      .addCase(fetchSalesAnalytics.fulfilled, (state, action) => {
        state.analytics = action.payload?.data || null;
      });
  },
});

export default adminUsersSlice.reducer;

