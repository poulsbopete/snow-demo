import React from 'react';
import { Employee } from '../types';
import { MapPinIcon, CalendarIcon, EnvelopeIcon } from '@heroicons/react/24/outline';

interface EmployeeGridProps {
  employees: Employee[];
}

const EmployeeGrid: React.FC<EmployeeGridProps> = ({ employees }) => {
  if (employees.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500 text-lg">No employees found</div>
        <p className="text-gray-400 mt-2">Click "Seed Sample Data" to add sample employee profiles</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {employees.map((employee) => (
        <div key={employee.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
          <div className="p-6">
            <div className="flex items-center space-x-4 mb-4">
              <img
                src={employee.headshot_url}
                alt={employee.name}
                className="w-16 h-16 rounded-full object-cover"
              />
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">{employee.name}</h3>
                <p className="text-sm text-primary-600 font-medium">{employee.role}</p>
                <p className="text-sm text-gray-500">{employee.department}</p>
              </div>
            </div>
            
            <div className="space-y-2 mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <MapPinIcon className="h-4 w-4 mr-2" />
                {employee.location}
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <CalendarIcon className="h-4 w-4 mr-2" />
                Started {new Date(employee.start_date).toLocaleDateString()}
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <EnvelopeIcon className="h-4 w-4 mr-2" />
                {employee.email}
              </div>
            </div>
            
            <p className="text-sm text-gray-700 mb-4 line-clamp-3">{employee.bio}</p>
            
            <div className="flex flex-wrap gap-2">
              {employee.skills.slice(0, 3).map((skill, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
                >
                  {skill}
                </span>
              ))}
              {employee.skills.length > 3 && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                  +{employee.skills.length - 3} more
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default EmployeeGrid;
