import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addUser } from '../features/users/usersSlice';
import { validateEmail, validatePhone } from '../utils/validation';

const AddUserForm: React.FC = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  const [validation, setValidation] = useState({
    email: { isValid: false, message: '' },
    phone: { isValid: false, message: '' },
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const dispatch = useDispatch();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateField = async (field: 'email' | 'phone', value: string) => {
    if (!value) {
      setValidation(prev => ({
        ...prev,
        [field]: { 
          isValid: false, 
          message: field === 'email' ? 'Email harus diisi' : 'Nomor telepon harus diisi' 
        },
      }));
      return false;
    }

    try {
      const apiKey = process.env.NEXT_PUBLIC_ABSTRACT_API_KEY || '';
      if (!apiKey) {
        throw new Error('API key tidak ditemukan. Harap periksa konfigurasi.');
      }

      const result = field === 'email' 
        ? await validateEmail(value, apiKey)
        : await validatePhone(value, apiKey);

      setValidation(prev => ({
        ...prev,
        [field]: { 
          isValid: result.isValid, 
          message: result.message,
          metadata: result.metadata
        },
      }));
      return result.isValid;
    } catch (error) {
      console.error(`Error validasi ${field}:`, error);
      const errorMessage = error instanceof Error ? error.message : 'Terjadi kesalahan saat validasi';
      setValidation(prev => ({
        ...prev,
        [field]: { 
          isValid: false, 
          message: `Gagal memvalidasi ${field === 'email' ? 'email' : 'nomor telepon'}: ${errorMessage}`,
          metadata: { error: errorMessage }
        },
      }));
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validasi field yang diperlukan
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setError('Nama depan dan nama belakang harus diisi');
      return;
    }

    // Pastikan minimal email atau telepon diisi
    if (!formData.email.trim() && !formData.phone.trim()) {
      setError('Harap isi email atau nomor telepon');
      return;
    }

    setIsSubmitting(true);

    try {
      // Validasi email jika diisi
      let isEmailValid = true;
      if (formData.email) {
        isEmailValid = await validateField('email', formData.email);
      }

      // Validasi telepon jika diisi
      let isPhoneValid = true;
      if (formData.phone) {
        isPhoneValid = await validateField('phone', formData.phone);
      }

      // Jika ada yang tidak valid, hentikan proses
      if ((formData.email && !isEmailValid) || (formData.phone && !isPhoneValid)) {
        setError('Harap perbaiki data yang tidak valid');
        return;
      }

      // Buat objek user baru
      const newUser = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        image: `https://ui-avatars.com/api/?name=${encodeURIComponent(
          `${formData.firstName.trim()} ${formData.lastName.trim()}`
        )}&background=random`,
        emailValid: formData.email ? isEmailValid : null,
        phoneValid: formData.phone ? isPhoneValid : null,
        emailMetadata: formData.email && validation.email.metadata || undefined,
        phoneMetadata: formData.phone && validation.phone.metadata || undefined,
      };

      // Tambahkan pengguna ke state
      dispatch(addUser(newUser));

      // Reset form
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
      });
      
      setValidation({
        email: { isValid: false, message: '' },
        phone: { isValid: false, message: '' },
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Terjadi kesalahan';
      setError(`Gagal menambahkan pengguna: ${errorMessage}`);
      console.error('Error menambahkan pengguna:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6">
      <h2 className="text-xl font-semibold mb-4">Add New User</h2>
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
              First Name *
            </label>
            <input
              type="text"
              id="firstName"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
              Last Name *
            </label>
            <input
              type="text"
              id="lastName"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        <div className="mb-4">
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <div className="relative">
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={(e) => validateField('email', e.target.value)}
              className={`w-full px-3 py-2 border ${
                validation.email.message
                  ? validation.email.isValid
                    ? 'border-green-500'
                    : 'border-red-500'
                  : 'border-gray-300'
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="user@example.com"
            />
            {validation.email.message && (
              <span
                className={`absolute right-3 top-2.5 text-sm ${
                  validation.email.isValid ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {validation.email.message}
              </span>
            )}
          </div>
        </div>

        <div className="mb-6">
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
            nomer HP
          </label>
          <div className="relative">
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              onBlur={(e) => validateField('phone', e.target.value)}
              className={`w-full px-3 py-2 border ${
                validation.phone.message
                  ? validation.phone.isValid
                    ? 'border-green-500'
                    : 'border-red-500'
                  : 'border-gray-300'
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="+1234567890"
            />
            {validation.phone.message && (
              <span
                className={`absolute right-3 top-2.5 text-sm ${
                  validation.phone.isValid ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {validation.phone.message}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Please provide either an email or phone number (at least one is required)
          </p>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting || (!validation.email.isValid && !validation.phone.isValid)}
            className={`px-4 py-2 rounded-md text-white ${
              isSubmitting || (!validation.email.isValid && !validation.phone.isValid)
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2`}
          >
            {isSubmitting ? 'Adding...' : 'Add User'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddUserForm;
