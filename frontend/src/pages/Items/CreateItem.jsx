import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { itemService } from '../../services/itemService';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

const CreateItem = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [loading, setLoading] = useState(false);

  // Redirect if not admin
  if (!isAdmin) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">You don't have permission to create items. Only administrators can create items.</p>
        <button
          onClick={() => navigate('/items')}
          className="mt-4 text-blue-600 hover:text-blue-500 font-medium"
        >
          Back to Items
        </button>
      </div>
    );
  }

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name: '',
      description: '',
      category: '',
      unit: '',
      specifications: ''
    }
  });

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      await itemService.createItem(data);
      toast.success('Item created successfully');
      navigate('/items');
    } catch (error) {
      console.error('Failed to create item:', error);
      toast.error(error.response?.data?.message || 'Failed to create item');
    } finally {
      setLoading(false);
    }
  };

  const commonCategories = [
    'Office Supplies',
    'Electronics',
    'Furniture',
    'Laboratory Equipment',
    'Books & Publications',
    'Software',
    'Maintenance Supplies',
    'Medical Supplies',
    'Computer Hardware',
    'Teaching Materials',
    'Sports Equipment',
    'Stationery',
    'Consumables'
  ];

  const commonUnits = [
    'Piece',
    'Set',
    'Box',
    'Pack',
    'Bottle',
    'Kilogram',
    'Gram',
    'Liter',
    'Meter',
    'Pair',
    'Roll',
    'Sheet',
    'License'
  ];

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <button
            onClick={() => navigate('/items')}
            className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-1" />
            Back to Items
          </button>
          
          <h1 className="text-2xl font-semibold leading-6 text-gray-900">Add New Item</h1>
          <p className="mt-2 text-sm text-gray-700">
            Create a new item that can be requested through indents. Only administrators can create items.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="bg-white shadow sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">
                Item Information
              </h3>
              
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium leading-6 text-gray-900">
                    Item Name *
                  </label>
                  <div className="mt-2">
                    <input
                      type="text"
                      id="name"
                      {...register('name', { 
                        required: 'Item name is required',
                        minLength: { value: 2, message: 'Name must be at least 2 characters' }
                      })}
                      className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
                      placeholder="Enter item name"
                    />
                    {errors.name && (
                      <p className="mt-2 text-sm text-red-600">{errors.name.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-medium leading-6 text-gray-900">
                    Description *
                  </label>
                  <div className="mt-2">
                    <textarea
                      id="description"
                      rows={3}
                      {...register('description', { 
                        required: 'Description is required',
                        minLength: { value: 10, message: 'Description must be at least 10 characters' }
                      })}
                      className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
                      placeholder="Describe the item, its purpose, and any relevant details"
                    />
                    {errors.description && (
                      <p className="mt-2 text-sm text-red-600">{errors.description.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="category" className="block text-sm font-medium leading-6 text-gray-900">
                      Category *
                    </label>
                    <div className="mt-2">
                      <input
                        type="text"
                        id="category"
                        list="categories"
                        {...register('category', { required: 'Category is required' })}
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
                        placeholder="Select or enter category"
                      />
                      <datalist id="categories">
                        {commonCategories.map(category => (
                          <option key={category} value={category} />
                        ))}
                      </datalist>
                      {errors.category && (
                        <p className="mt-2 text-sm text-red-600">{errors.category.message}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="unit" className="block text-sm font-medium leading-6 text-gray-900">
                      Unit of Measurement
                    </label>
                    <div className="mt-2">
                      <input
                        type="text"
                        id="unit"
                        list="units"
                        {...register('unit')}
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
                        placeholder="e.g., Piece, Set, Kg, etc."
                      />
                      <datalist id="units">
                        {commonUnits.map(unit => (
                          <option key={unit} value={unit} />
                        ))}
                      </datalist>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="specifications" className="block text-sm font-medium leading-6 text-gray-900">
                    Specifications / Technical Details
                  </label>
                  <div className="mt-2">
                    <textarea
                      id="specifications"
                      rows={4}
                      {...register('specifications')}
                      className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
                      placeholder="Enter technical specifications, model numbers, dimensions, or other relevant details (optional)"
                    />
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    Include any technical details, model numbers, dimensions, or requirements that might be important for procurement.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/items')}
              className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-md bg-primary-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateItem;