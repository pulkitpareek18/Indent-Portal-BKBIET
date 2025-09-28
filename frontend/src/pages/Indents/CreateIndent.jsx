import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { indentService } from '../../services/indentService';
import { itemService } from '../../services/itemService';
import { LoadingSpinner } from '../../components/UI/LoadingSpinner';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

const CreateIndent = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [availableItems, setAvailableItems] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(true);

  const { register, control, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      title: '',
      description: '',
      priority: 'medium',
      justification: '',
      items: [{ item: '', quantity: 1, notes: '' }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items'
  });

  useEffect(() => {
    fetchAvailableItems();
  }, []);

  const fetchAvailableItems = async () => {
    try {
      setItemsLoading(true);
      console.log('Fetching available items...');
      const response = await itemService.getAllItems();
      console.log('Items API response:', response);
      
      // Handle the response structure from backend: { success: true, data: items, pagination: {...} }
      const items = response?.data || response || [];
      console.log('Extracted items:', items);
      
      const itemsArray = Array.isArray(items) ? items : [];
      console.log('Final items array:', itemsArray);
      setAvailableItems(itemsArray);
    } catch (error) {
      console.error('Failed to fetch items:', error);
      toast.error('Failed to load available items');
      setAvailableItems([]); // Ensure it's always an array
    } finally {
      setItemsLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      
      // Validate that at least one item is selected
      if (!data.items || data.items.length === 0 || !data.items[0].item) {
        toast.error('Please add at least one item to the indent');
        return;
      }

      const indentData = {
        ...data,
        items: data.items.filter(item => item.item && item.quantity > 0)
      };

      await indentService.createIndent(indentData);
      toast.success('Indent created successfully');
      navigate('/indents/my-indents');
    } catch (error) {
      console.error('Failed to create indent:', error);
      toast.error(error.response?.data?.message || 'Failed to create indent');
    } finally {
      setLoading(false);
    }
  };

  const addItem = () => {
    append({ item: '', quantity: 1, notes: '' });
  };

  const removeItem = (index) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  if (itemsLoading) return <LoadingSpinner />;

  // Debug logging
  console.log('availableItems type:', typeof availableItems);
  console.log('availableItems value:', availableItems);
  console.log('availableItems is array:', Array.isArray(availableItems));

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold leading-6 text-gray-900">Create New Indent</h1>
          <p className="mt-2 text-sm text-gray-700">
            Submit a new indent request for approval through the departmental hierarchy.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Information */}
          <div className="bg-white shadow sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">
                Basic Information
              </h3>
              
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium leading-6 text-gray-900">
                    Indent Title *
                  </label>
                  <div className="mt-2">
                    <input
                      type="text"
                      id="title"
                      {...register('title', { required: 'Title is required' })}
                      className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
                      placeholder="Enter indent title"
                    />
                    {errors.title && (
                      <p className="mt-2 text-sm text-red-600">{errors.title.message}</p>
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
                      rows={4}
                      {...register('description', { required: 'Description is required' })}
                      className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
                      placeholder="Describe the purpose and requirements of this indent"
                    />
                    {errors.description && (
                      <p className="mt-2 text-sm text-red-600">{errors.description.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="priority" className="block text-sm font-medium leading-6 text-gray-900">
                      Priority
                    </label>
                    <div className="mt-2">
                      <select
                        id="priority"
                        {...register('priority')}
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium leading-6 text-gray-900">
                      Department
                    </label>
                    <div className="mt-2">
                      <input
                        type="text"
                        value={user?.department || 'N/A'}
                        disabled
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 bg-gray-50 sm:text-sm sm:leading-6"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="justification" className="block text-sm font-medium leading-6 text-gray-900">
                    Justification *
                  </label>
                  <div className="mt-2">
                    <textarea
                      id="justification"
                      rows={3}
                      {...register('justification', { required: 'Justification is required' })}
                      className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
                      placeholder="Provide justification for this indent request"
                    />
                    {errors.justification && (
                      <p className="mt-2 text-sm text-red-600">{errors.justification.message}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="bg-white shadow sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold leading-6 text-gray-900">
                  Required Items
                </h3>
                <button
                  type="button"
                  onClick={addItem}
                  className="inline-flex items-center rounded-md bg-primary-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
                >
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Add Item
                </button>
              </div>

              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end p-4 border border-gray-200 rounded-lg">
                    <div className="sm:col-span-5">
                      <label className="block text-sm font-medium leading-6 text-gray-900">
                        Item *
                      </label>
                      <div className="mt-2">
                        <select
                          {...register(`items.${index}.item`, { required: 'Item is required' })}
                          className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
                        >
                          <option value="">Select an item...</option>
                          {Array.isArray(availableItems) && availableItems.map((item) => (
                            <option key={item._id} value={item._id}>
                              {item.name} - {item.category}
                            </option>
                          ))}
                        </select>
                        {errors.items?.[index]?.item && (
                          <p className="mt-1 text-sm text-red-600">{errors.items[index].item.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium leading-6 text-gray-900">
                        Quantity *
                      </label>
                      <div className="mt-2">
                        <input
                          type="number"
                          min="1"
                          {...register(`items.${index}.quantity`, { 
                            required: 'Quantity is required',
                            min: { value: 1, message: 'Quantity must be at least 1' }
                          })}
                          className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
                        />
                        {errors.items?.[index]?.quantity && (
                          <p className="mt-1 text-sm text-red-600">{errors.items[index].quantity.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="sm:col-span-4">
                      <label className="block text-sm font-medium leading-6 text-gray-900">
                        Notes
                      </label>
                      <div className="mt-2">
                        <input
                          type="text"
                          {...register(`items.${index}.notes`)}
                          className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
                          placeholder="Optional notes"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-1">
                      {fields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="inline-flex items-center justify-center rounded-md bg-red-600 p-2 text-white shadow-sm hover:bg-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/indents/my-indents')}
              className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-md bg-primary-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Indent'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateIndent;