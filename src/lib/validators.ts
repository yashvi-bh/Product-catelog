/**
 * Validation utility functions for all form inputs
 * Returns { isValid: boolean, error?: string }
 */

export const validators = {
  /**
   * Product Name Validation
   * - Required
   * - Minimum 3 characters
   * - Maximum 100 characters
   * - Letters, numbers, spaces, hyphens, and apostrophes
   */
  productName: (value: string): { isValid: boolean; error?: string } => {
    if (!value || value.trim() === '') {
      return { isValid: false, error: 'Product name is required' };
    }
    if (value.trim().length < 3) {
      return { isValid: false, error: 'Product name must be at least 3 characters' };
    }
    if (value.length > 100) {
      return { isValid: false, error: 'Product name must be less than 100 characters' };
    }
    if (!/^[a-zA-Z0-9\s\-']+$/.test(value)) {
      return { isValid: false, error: 'Product name contains invalid characters' };
    }
    return { isValid: true };
  },

  /**
   * SKU (Stock Keeping Unit) Validation
   * - Required
   * - Uppercase letters, numbers, and hyphens only
   * - 3-20 characters
   */
  sku: (value: string): { isValid: boolean; error?: string } => {
    if (!value || value.trim() === '') {
      return { isValid: false, error: 'SKU is required' };
    }
    if (value.length < 3) {
      return { isValid: false, error: 'SKU must be at least 3 characters' };
    }
    if (value.length > 20) {
      return { isValid: false, error: 'SKU must be less than 20 characters' };
    }
    if (!/^[A-Z0-9\-]+$/.test(value)) {
      return { isValid: false, error: 'SKU must contain only uppercase letters, numbers, and hyphens' };
    }
    return { isValid: true };
  },

  /**
   * Price Validation
   * - Required
   * - Must be a positive number
   * - Maximum 2 decimal places
   */
  price: (value: string | number): { isValid: boolean; error?: string } => {
    if (value === '' || value === null || value === undefined) {
      return { isValid: false, error: 'Price is required' };
    }
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numValue)) {
      return { isValid: false, error: 'Price must be a valid number' };
    }
    if (numValue <= 0) {
      return { isValid: false, error: 'Price must be greater than 0' };
    }
    if (numValue > 10000000) {
      return { isValid: false, error: 'Price cannot exceed 10,000,000' };
    }
    // Check up to 2 decimal places
    const strVal = numValue.toString();
    if (strVal.includes('.') && strVal.split('.')[1].length > 2) {
      return { isValid: false, error: 'Price can only have up to 2 decimal places' };
    }
    return { isValid: true };
  },

  /**
   * Stock Validation
   * - Required
   * - Must be a non-negative integer
   * - No decimals
   */
  stock: (value: string | number): { isValid: boolean; error?: string } => {
    if (value === '' || value === null || value === undefined) {
      return { isValid: false, error: 'Stock is required' };
    }
    const numValue = typeof value === 'string' ? Number(value) : value;
    if (isNaN(numValue)) {
      return { isValid: false, error: 'Stock must be a valid number' };
    }
    if (numValue < 0) {
      return { isValid: false, error: 'Stock cannot be negative' };
    }
    if (!Number.isInteger(numValue)) {
      return { isValid: false, error: 'Stock must be a whole number' };
    }
    if (numValue > 1000000) {
      return { isValid: false, error: 'Stock cannot exceed 1,000,000' };
    }
    return { isValid: true };
  },

  /**
   * Description Validation
   * - Required
   * - Minimum 10 characters
   * - Maximum 1000 characters
   */
  description: (value: string): { isValid: boolean; error?: string } => {
    if (!value || value.trim() === '') {
      return { isValid: false, error: 'Description is required' };
    }
    if (value.trim().length < 10) {
      return { isValid: false, error: 'Description must be at least 10 characters' };
    }
    if (value.length > 1000) {
      return { isValid: false, error: 'Description must be less than 1000 characters' };
    }
    return { isValid: true };
  },

  /**
   * Category Validation
   * - Required
   * - Must be a valid UUID
   */
  category: (value: string): { isValid: boolean; error?: string } => {
    if (!value || value.trim() === '') {
      return { isValid: false, error: 'Please select a category' };
    }
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
    if (!isUuid) {
      return { isValid: false, error: 'Invalid category format' };
    }
    return { isValid: true };
  },

  /**
   * Category Name Validation
   * - Required
   * - Min 2 characters
   * - Max 50 characters
   */
  categoryName: (value: string): { isValid: boolean; error?: string } => {
    if (!value || value.trim() === '') {
      return { isValid: false, error: 'Category name is required' };
    }
    if (value.trim().length < 2) {
      return { isValid: false, error: 'Category name must be at least 2 characters' };
    }
    if (value.length > 50) {
      return { isValid: false, error: 'Category name must be less than 50 characters' };
    }
    return { isValid: true };
  },

  /**
   * Collection Name Validation
   */
  collectionName: (value: string): { isValid: boolean; error?: string } => {
    if (!value || value.trim() === '') {
      return { isValid: false, error: 'Collection name is required' };
    }
    if (value.trim().length < 2) {
      return { isValid: false, error: 'Collection name must be at least 2 characters' };
    }
    if (value.length > 50) {
      return { isValid: false, error: 'Collection name must be less than 50 characters' };
    }
    return { isValid: true };
  },

  /**
   * Icon Validation
   * - Optional
   * - Max 5 characters (to allow emojis or short text)
   */
  icon: (value: string): { isValid: boolean; error?: string } => {
    if (!value || value.trim() === '') {
      return { isValid: true }; // Optional
    }
    // Using Array.from to correctly count emojis which might use multiple characters internally
    if (Array.from(value.trim()).length > 5) {
      return { isValid: false, error: 'Icon must be 5 characters or less' };
    }
    return { isValid: true };
  },

  /**
   * Image URL/path Validation
   * - Optional
   * - Must be valid URL or local file path
   */
  imageUrl: (value: string): { isValid: boolean; error?: string } => {
    if (!value || value.trim() === '') {
      return { isValid: true }; // Optional
    }
    // If it's a local file upload path returned by our /api/upload
    if (value.startsWith('/uploads/')) {
      return { isValid: true };
    }
    // Else check if it is a valid web URL
    try {
      new URL(value);
      return { isValid: true };
    } catch {
      return { isValid: false, error: 'Please enter a valid image URL' };
    }
  },

  /**
   * Email Validation
   */
  email: (value: string): { isValid: boolean; error?: string } => {
    if (!value || value.trim() === '') {
      return { isValid: false, error: 'Email is required' };
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      return { isValid: false, error: 'Please enter a valid email address' };
    }
    return { isValid: true };
  },

  /**
   * Password Validation
   * - Required
   * - Min 8 characters
   */
  password: (value: string): { isValid: boolean; error?: string } => {
    if (!value || value.length === 0) {
      return { isValid: false, error: 'Password is required' };
    }
    if (value.length < 8) {
      return { isValid: false, error: 'Password must be at least 8 characters' };
    }
    return { isValid: true };
  },
};
