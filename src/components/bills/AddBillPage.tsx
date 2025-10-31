'use client';

import React, { useState, useRef } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';
import { Card } from '../ui/Card';
import { api, generateBillNumber, isValidEmail, isValidMobile } from '../../utils';
import { Camera, Upload } from 'lucide-react';

export const AddBillPage = () => {
  const [formData, setFormData] = useState({
    billNo: generateBillNumber(),
    customerName: '',
    customerEmail: '',
    customerMobile: '',
    amount: '',
    advance: '',
    status: 'Pending' as 'Pending' | 'Paid' | 'Cancelled' | 'In Progress',
    deliveryDate: '',
    notes: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const statusOptions = [
    { value: 'Pending', label: 'Pending' },
    { value: 'Paid', label: 'Paid' },
    { value: 'In Progress', label: 'In Progress' },
    { value: 'Cancelled', label: 'Cancelled' },
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.billNo.trim()) {
      newErrors.billNo = 'Bill number is required';
    }

    if (!formData.customerName.trim()) {
      newErrors.customerName = 'Customer name is required';
    }

    if (!formData.customerEmail.trim()) {
      newErrors.customerEmail = 'Customer email is required';
    } else if (!isValidEmail(formData.customerEmail)) {
      newErrors.customerEmail = 'Please enter a valid email';
    }

    if (!formData.customerMobile.trim()) {
      newErrors.customerMobile = 'Customer mobile is required';
    } else if (!isValidMobile(formData.customerMobile)) {
      newErrors.customerMobile = 'Please enter a valid 10-digit mobile number';
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }

    if (!formData.advance || parseFloat(formData.advance) < 0) {
      newErrors.advance = 'Advance cannot be negative';
    }

    if (parseFloat(formData.advance) > parseFloat(formData.amount)) {
      newErrors.advance = 'Advance cannot be greater than amount';
    }

    if (!formData.deliveryDate) {
      newErrors.deliveryDate = 'Delivery date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setSuccess('');

    try {
      let billImageUrl = '';

      // Upload image if selected
      if (imageFile) {
        setUploading(true);
        const uploadResult = await api.uploadFile(imageFile);
        if (uploadResult.success) {
          billImageUrl = uploadResult.data.url;
        } else {
          throw new Error('Failed to upload image');
        }
        setUploading(false);
      }

      // Calculate rest amount
      const restAmount = parseFloat(formData.amount) - parseFloat(formData.advance);

      // Create bill
      const billData = {
        ...formData,
        amount: parseFloat(formData.amount),
        advance: parseFloat(formData.advance),
        restAmount,
        deliveryDate: new Date(formData.deliveryDate),
        billImage: billImageUrl,
      };

      const result = await api.createBill(billData);
      
      if (result.success) {
        setSuccess('Bill created successfully!');
        // Reset form
        setFormData({
          billNo: generateBillNumber(),
          customerName: '',
          customerEmail: '',
          customerMobile: '',
          amount: '',
          advance: '',
          status: 'Pending' as 'Pending' | 'Paid' | 'Cancelled' | 'In Progress',
          deliveryDate: '',
          notes: '',
        });
        setImageFile(null);
        setImagePreview(null);
        setErrors({});
      } else {
        setErrors({ form: result.message });
      }
    } catch (error) {
      setErrors({ form: 'Failed to create bill. Please try again.' });
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  const restAmount = formData.amount && formData.advance 
    ? parseFloat(formData.amount) - parseFloat(formData.advance)
    : 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Add New Bill
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Create a new bill for customer
        </p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 p-4 rounded-lg">
          {success}
        </div>
      )}

      {/* Form Error */}
      {errors.form && (
        <div className="bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 p-4 rounded-lg">
          {errors.form}
        </div>
      )}

      {/* Add Bill Form */}
      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Bill Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Bill Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Bill Number"
                name="billNo"
                value={formData.billNo}
                onChange={handleChange}
                placeholder="e.g., INV-2025-001"
                error={errors.billNo}
                required
              />
              <Input
                label="Billing Date"
                type="date"
                name="billingDate"
                value={new Date().toISOString().split('T')[0]}
                disabled
              />
            </div>
          </div>

          {/* Customer Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Customer Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Customer Name"
                name="customerName"
                value={formData.customerName}
                onChange={handleChange}
                placeholder="Enter customer name"
                error={errors.customerName}
                required
              />
              <Input
                label="Customer Email"
                type="email"
                name="customerEmail"
                value={formData.customerEmail}
                onChange={handleChange}
                placeholder="customer@example.com"
                error={errors.customerEmail}
                required
              />
            </div>
            <div className="mt-4">
              <Input
                label="Mobile Number"
                name="customerMobile"
                value={formData.customerMobile}
                onChange={handleChange}
                placeholder="Enter 10-digit mobile number"
                error={errors.customerMobile}
                maxLength={10}
                required
              />
            </div>
          </div>

          {/* Billing Details */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Billing Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Amount"
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                placeholder="0.00"
                error={errors.amount}
                min="0"
                step="0.01"
                required
              />
              <Input
                label="Advance"
                type="number"
                name="advance"
                value={formData.advance}
                onChange={handleChange}
                placeholder="0.00"
                error={errors.advance}
                min="0"
                step="0.01"
                required
              />
              <Input
                label="Rest Amount"
                type="number"
                value={restAmount.toFixed(2)}
                placeholder="Auto-calculated"
                disabled
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <Select
                label="Status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                options={statusOptions}
                required
              />
              <Input
                label="Delivery Date"
                type="date"
                name="deliveryDate"
                value={formData.deliveryDate}
                onChange={handleChange}
                error={errors.deliveryDate}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
          </div>

          {/* Bill Image */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Bill Image (Optional)
            </h3>
            <div className="space-y-4">
              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  icon={<Upload size={16} />}
                >
                  Choose from Device
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => cameraInputRef.current?.click()}
                  icon={<Camera size={16} />}
                >
                  Use Camera
                </Button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileSelect}
                className="hidden"
              />

              {imagePreview && (
                <div className="mt-4">
                  <img
                    src={imagePreview}
                    alt="Bill preview"
                    className="max-w-xs h-auto rounded-lg border border-gray-200 dark:border-gray-700"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Notes */}
          <div>
            <Textarea
              label="Notes (Optional)"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Add any additional notes..."
              rows={3}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <Button
              type="submit"
              loading={loading || uploading}
              disabled={loading || uploading}
              className="flex-1 md:flex-initial"
            >
              {uploading ? 'Uploading Image...' : 'Save Bill'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFormData({
                  billNo: generateBillNumber(),
                  customerName: '',
                  customerEmail: '',
                  customerMobile: '',
                  amount: '',
                  advance: '',
                  status: 'Pending' as 'Pending' | 'Paid' | 'Cancelled' | 'In Progress',
                  deliveryDate: '',
                  notes: '',
                });
                setImageFile(null);
                setImagePreview(null);
                setErrors({});
                setSuccess('');
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};