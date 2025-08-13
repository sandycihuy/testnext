import Image from 'next/image';
import { User } from '../features/users/usersSlice';
import { CheckCircleIcon, XCircleIcon, InformationCircleIcon } from '@heroicons/react/20/solid';

interface UserCardProps {
  user: User;
}

const UserCard: React.FC<UserCardProps> = ({ user }) => {
  const renderValidationStatus = (isValid: boolean | null | undefined, type: 'email' | 'phone') => {
    if (isValid === null || isValid === undefined) return null;
    
    const text = type === 'email' 
      ? isValid ? 'Email Valid' : 'Email Tidak Valid' 
      : isValid ? 'Telepon Valid' : 'Telepon Tidak Valid';
    
    const icon = isValid ? (
      <CheckCircleIcon className="h-4 w-4 text-green-500" aria-hidden="true" />
    ) : (
      <XCircleIcon className="h-4 w-4 text-red-500" aria-hidden="true" />
    );
    
    return (
      <div className="flex items-center space-x-1 text-xs">
        {icon}
        <span className={isValid ? 'text-green-600' : 'text-red-600'}>{text}</span>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden transition-transform duration-200 hover:shadow-lg hover:-translate-y-1">
      <div className="p-4">
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <Image
              className="h-16 w-16 rounded-full object-cover"
              src={user.image || '/default-avatar.png'}
              alt={`${user.firstName} ${user.lastName}`}
              width={64}
              height={64}
              unoptimized={!user.image}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {user.firstName} {user.lastName}
              </h3>
              {user.isNew && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Baru
                </span>
              )}
            </div>
            
            {user.email && (
              <div className="mt-1">
                <p className="text-sm text-gray-700 truncate">{user.email}</p>
                {renderValidationStatus(user.emailValid, 'email')}
              </div>
            )}
            
            {user.phone && (
              <div className="mt-1">
                <p className="text-sm text-gray-700">
                  {user.phoneMetadata?.formattedNumber || user.phone}
                </p>
                {renderValidationStatus(user.phoneValid, 'phone')}
              </div>
            )}
            
            {/* Tampilkan informasi tambahan jika ada */}
            {(user.emailMetadata?.carrier || user.phoneMetadata?.carrier) && (
              <div className="mt-2 pt-2 border-t border-gray-100">
                <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                  {user.emailMetadata?.carrier && (
                    <span className="flex items-center">
                      <InformationCircleIcon className="h-3.5 w-3.5 mr-1" />
                      {user.emailMetadata.carrier}
                    </span>
                  )}
                  {user.phoneMetadata?.carrier && (
                    <span className="flex items-center">
                      <InformationCircleIcon className="h-3.5 w-3.5 mr-1" />
                      {user.phoneMetadata.carrier}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserCard;
