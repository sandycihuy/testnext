'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchUsers, selectFilteredUsers } from '../features/users/usersSlice';
import UserCard from '../components/UserCard';
import SearchBar from '../components/SearchBar';
import AddUserForm from '../components/AddUserForm';
import Pagination from '../components/Pagination';

const ITEMS_PER_PAGE = 10;

export default function UserManager() {
  const dispatch = useAppDispatch();
  const { status, error, currentPage } = useAppSelector((state) => state.users);
  const filteredUsers = useAppSelector(selectFilteredUsers);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchUsers({ page: currentPage, limit: ITEMS_PER_PAGE }));
    }
  }, [dispatch, status, currentPage]);

  const indexOfLastUser = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstUser = indexOfLastUser - ITEMS_PER_PAGE;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">User Manager</h1>
          <p className="mt-2 text-lg text-gray-600">
            Kelola pengguna dengan mudah
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h2 className="text-xl font-semibold">Daftar Pengguna</h2>
                <SearchBar />
              </div>

              {status === 'loading' ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
              ) : status === 'failed' ? (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-5 w-5 text-red-400"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-red-700">
                        Gagal memuat data: {error}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {currentUsers.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {currentUsers.map((user) => (
                        <UserCard key={user.id} user={user} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1}
                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                      </svg>
                      <h3 className="mt-2 text-sm font-medium text-gray-900">
                        Data pengguna tidak ditemukan
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Coba ubah kata kunci pencarian atau tambahkan pengguna baru.
                      </p>
                    </div>
                  )}
                  <Pagination itemsPerPage={ITEMS_PER_PAGE} />
                </>
              )}
            </div>
          </div>

          <div>
            <AddUserForm />
          </div>
        </div>
      </div>
    </div>
  );
}
