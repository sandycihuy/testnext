import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';


export interface ValidationMetadata {
  isMock?: boolean;
  formattedNumber?: string;
  error?: string;
  carrier?: string;
  location?: string;
  type?: string;
  [key: string]: unknown;
}

export interface User {
  id: string | number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  image: string;
  isNew?: boolean;
  emailValid?: boolean | null;
  phoneValid?: boolean | null;
  emailMetadata?: ValidationMetadata;
  phoneMetadata?: ValidationMetadata;
}

interface UsersState {
  users: User[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  searchQuery: string;
  currentPage: number;
  total: number;
  limit: number;
}

const initialState: UsersState = {
  users: [],
  status: 'idle',
  error: null,
  searchQuery: '',
  currentPage: 1,
  total: 0,
  limit: 10,
};

export const fetchUsers = createAsyncThunk(
  'users/fetchUsers',
  async ({ page, limit }: { page: number; limit: number }) => {
    const skip = (page - 1) * limit;
    const response = await axios.get(
      `https://dummyjson.com/users?limit=${limit}&skip=${skip}&select=id,firstName,lastName,email,phone,image`
    );
    return response.data;
  }
);

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
      state.currentPage = 1;
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    addUser(state, action: PayloadAction<Omit<User, 'id'> & { id?: string | number }>) {
      const newUser = {
        id: action.payload.id || Date.now(),
        ...action.payload,
        isNew: true,
      };
      state.users.unshift(newUser as User);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.users = action.payload.users;
        state.total = action.payload.total;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Failed to fetch users';
      });
  },
});

export const { setSearchQuery, setCurrentPage, addUser } = usersSlice.actions;

// Selector to get the entire users state
export const selectUsersState = (state: { users: UsersState }) => state.users;

export const selectFilteredUsers = (state: { users: UsersState }) => {
  const { users, searchQuery } = state.users;
  if (!searchQuery) return users;
  
  const query = searchQuery.toLowerCase();
  return users.filter(
    (user) =>
      user.firstName.toLowerCase().includes(query) ||
      user.lastName.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.phone.includes(query)
  );
};

export default usersSlice.reducer;
