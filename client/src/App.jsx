
import { useEffect, useState } from 'react'
import {
  LayoutDashboard,
  Package,
  Boxes,
  Truck,
  History,
  Scissors,
  Settings,
  Search,
  Bell,
  Plus,
  Layers,
  Ruler,
  AlertTriangle,
  ArrowDownUp,
  Pencil,
  Trash2,
  X,
  RotateCcw,
  CheckCircle,
  Info
} from 'lucide-react'

import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const emptyProduct = {
  name: '',
  sku: '',
  category: '',
  type: '',
  width: '',
  thickness: '',
  brand: '',
  standardRollLength: '',
  purchasePrice: '',
  sellingPrice: '',
  minimumStock: ''
}

const emptyRollRow = {
  rollCode: '',
  originalLength: ''
}

function App() {
  const [apiMessage, setApiMessage] = useState('Checking...')
  const [showLandingPage, setShowLandingPage] = useState(
  window.location.pathname === '/company'
)
  const [activePortal, setActivePortal] = useState(() =>
  new URLSearchParams(window.location.search).get('portal')?.toLowerCase() === 'employee'
    ? 'Employee'
    : 'Admin'
)
  const [activePage, setActivePage] = useState(() =>
  new URLSearchParams(window.location.search).get('portal')?.toLowerCase() === 'employee'
    ? 'Inventory'
    : 'Dashboard'
)
  const [vendors, setVendors] = useState([])
  const [vendorSearch, setVendorSearch] = useState('')

const [showVendorForm, setShowVendorForm] = useState(false)
const [editingVendorId, setEditingVendorId] = useState(null)

const [vendorForm, setVendorForm] = useState({
  name: '',
  contactPerson: '',
  phone: '',
  email: '',
  address: ''
})

  const [products, setProducts] = useState([])
  const [inactiveProducts, setInactiveProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(false)
  const [inactiveLoading, setInactiveLoading] = useState(false)

  const [productError, setProductError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [showProductForm, setShowProductForm] = useState(false)
  const [formData, setFormData] = useState(emptyProduct)
  const [editingId, setEditingId] = useState(null)
  const [savingProduct, setSavingProduct] = useState(false)

  const [searchTerm, setSearchTerm] = useState('')

  // Inventory states
  const [rolls, setRolls] = useState([])
  const [inventorySummary, setInventorySummary] = useState({
    totalRolls: 0,
    totalLength: 0,
    emptyRolls: 0,
    damagedRolls: 0
  })

  const [inventoryLoading, setInventoryLoading] = useState(false)
  const [inventoryError, setInventoryError] = useState('')
  const [inventorySuccess, setInventorySuccess] = useState('')

  const [showStockForm, setShowStockForm] = useState(false)
  const [savingStock, setSavingStock] = useState(false)

  const [stockForm, setStockForm] = useState({
    productId: '',
    vendorName: '',
    purchasePrice: '',
    rolls: [{ ...emptyRollRow }]
  })

  // Tape Cutting states
  const [selectedProductId, setSelectedProductId] = useState('')
  const [selectedRollId, setSelectedRollId] = useState('')
  const [cutLength, setCutLength] = useState('')
  const [savingCut, setSavingCut] = useState(false)
  const [cutError, setCutError] = useState('')
  const [cutSuccess, setCutSuccess] = useState('')
  
  const [stockTransactions, setStockTransactions] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState('')
  const [historySearch, setHistorySearch] = useState('')
  const [historyType, setHistoryType] = useState('All')
  const [purchaseSearch, setPurchaseSearch] = useState('')
  const [companySettings, setCompanySettings] = useState(() => {
  const defaultSettings = {
    companyName: 'Motobond Industries',
    email: '',
    phone: '',
    address: '',
    currency: 'INR',
    emailNotifications: true,
    lowStockNotifications: true
  }

  try {
    const savedSettings = localStorage.getItem('motobondSettings')

    return savedSettings
      ? { ...defaultSettings, ...JSON.parse(savedSettings) }
      : defaultSettings
  } catch {
    return defaultSettings
  }
})
  

  const navigation = activePortal === 'Employee'
  ? [
      { name: 'Inventory', icon: Package },
      { name: 'Tape Cutting', icon: Scissors },
      { name: 'Stock History', icon: History }
    ]
  : [
      { name: 'Dashboard', icon: LayoutDashboard },
      { name: 'Inventory', icon: Package },
      { name: 'Products', icon: Boxes },
      { name: 'Vendors', icon: Truck },
      { name: 'Tape Cutting', icon: Scissors },
      { name: 'Stock History', icon: History },
      { name: 'Purchase History', icon: History },
      { name: 'Settings', icon: Settings }
    ]

  const moduleDescriptions = {
    Vendors: 'Manage suppliers and track their purchase records.',
    'Stock History': 'Review inventory purchases, cuts and stock adjustments.',
    'Purchase History': 'View all stock purchases, supplier details and purchase costs.',
    Settings: 'Manage your inventory application settings.'
  }

  // Load active products
  const loadProducts = async () => {
    try {
      setProductsLoading(true)
      setProductError('')

      const response = await fetch(`${API_URL}/api/products`)

      if (!response.ok) {
        throw new Error('Could not load products.')
      }

      const data = await response.json()
      setProducts(data)
    } catch (error) {
      setProductError(error.message)
    } finally {
      setProductsLoading(false)
    }
  }
  // Load vendors from backend
const loadVendors = async () => {
  try {
    const response = await fetch(`${API_URL}/api/vendors`)

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Could not load vendors.')
    }

    setVendors(data)
  } catch (error) {
    console.error('Vendor loading error:', error)
  }
}
// Add a new vendor
const handleVendorSubmit = async (e) => {
  e.preventDefault()

  try {
    const response = await fetch(
      editingVendorId
        ? `${API_URL}/api/vendors/${editingVendorId}`
        : `${API_URL}/api/vendors`,
      {
        method: editingVendorId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(vendorForm)
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Could not save vendor.')
    }

    if (editingVendorId) {
      await loadVendors()
    } else {
      setVendors(prev => [data.vendor, ...prev])
    }

    setVendorForm({
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: ''
    })

    setEditingVendorId(null)
    setShowVendorForm(false)

    alert(
      editingVendorId
        ? 'Vendor updated successfully!'
        : 'Vendor added successfully!'
    )

  } catch (error) {
    alert(error.message)
  }
}
// Edit vendor
const handleEditVendor = vendor => {
  setVendorForm({
    name: vendor.name || '',
    contactPerson: vendor.contactPerson || '',
    phone: vendor.phone || '',
    email: vendor.email || '',
    address: vendor.address || ''
  })

  setEditingVendorId(vendor._id)
  setShowVendorForm(true)
}

// Delete vendor
const handleDeleteVendor = async vendorId => {
  const confirmed = window.confirm(
    'Are you sure you want to delete this vendor?'
  )

  if (!confirmed) return

  try {
    const response = await fetch(
      `${API_URL}/api/vendors/${vendorId}`,
      { method: 'DELETE' }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Could not delete vendor.')
    }

    setVendors(prev =>
      prev.filter(vendor => vendor._id !== vendorId)
    )

    alert('Vendor deleted successfully!')

  } catch (error) {
    alert(error.message)
  }
}

  // Load deactivated products
  const loadInactiveProducts = async () => {
    try {
      setInactiveLoading(true)

      const response = await fetch(
        `${API_URL}/api/products?status=inactive`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not load deactivated products.')
      }

      setInactiveProducts(data)
    } catch (error) {
      setProductError(error.message)
    } finally {
      setInactiveLoading(false)
    }
  }

  // Check backend connection
  useEffect(() => {
    fetch(`${API_URL}/`)
      .then(response => response.json())
      .then(data => setApiMessage(data.message))
      .catch(() => setApiMessage('Backend unavailable'))
  }, [])

  // Load product lists when Products page opens
  useEffect(() => {
    if (activePage === 'Products') {
      loadProducts()
      loadInactiveProducts()
    }
  }, [activePage])

  // Load inventory when Inventory page opens
  useEffect(() => {
    if (activePage === 'Inventory') {
      loadProducts()
      loadInventory()
    }
  }, [activePage])

  // Load products and rolls when Tape Cutting page opens
  useEffect(() => {
    if (activePage === 'Tape Cutting') {
      loadProducts()
      loadInventory()

      setCutError('')
      setCutSuccess('')
      setCutLength('')
      setSelectedProductId('')
      setSelectedRollId('')
    }
  }, [activePage])
// Load stock history when Dashboard or Stock History page opens
useEffect(() => {
  if (activePage === 'Dashboard') {
    loadProducts()
    loadInventory()
    loadStockHistory()
  }

  if (activePage === 'Stock History') {
    loadStockHistory()
  }
  
  if (activePage === 'Vendors') {
  loadVendors()
}

if (activePage === 'Purchase History') {
  loadInventory()
}

}, [activePage])

  // Automatically hide messages
  useEffect(() => {
    if (!successMessage) return

    const timer = setTimeout(() => {
      setSuccessMessage('')
    }, 3000)

    return () => clearTimeout(timer)
  }, [successMessage])

  useEffect(() => {
    if (!inventorySuccess) return

    const timer = setTimeout(() => {
      setInventorySuccess('')
    }, 4000)

    return () => clearTimeout(timer)
  }, [inventorySuccess])

  useEffect(() => {
    if (!cutSuccess) return

    const timer = setTimeout(() => {
      setCutSuccess('')
    }, 5000)

    return () => clearTimeout(timer)
  }, [cutSuccess])

  // Load inventory rolls and summary
  const loadInventory = async () => {
    try {
      setInventoryLoading(true)
      setInventoryError('')

      const [rollsResponse, summaryResponse] = await Promise.all([
        fetch(`${API_URL}/api/rolls`),
        fetch(`${API_URL}/api/rolls/summary`)
      ])

      const rollsData = await rollsResponse.json()
      const summaryData = await summaryResponse.json()

      if (!rollsResponse.ok) {
        throw new Error(rollsData.message || 'Could not load inventory.')
      }

      if (!summaryResponse.ok) {
        throw new Error(summaryData.message || 'Could not load inventory summary.')
      }

      setRolls(rollsData)
      setInventorySummary(summaryData)
    } catch (error) {
      setInventoryError(error.message)
    } finally {
      setInventoryLoading(false)
    }
  }
  // Load stock transaction history
const loadStockHistory = async () => {
  try {
    setHistoryLoading(true)
    setHistoryError('')

    const response = await fetch(
      `${API_URL}/api/stock-transactions`
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to load stock history.')
    }

    setStockTransactions(data.transactions || [])

  } catch (error) {
    setHistoryError(error.message)
  } finally {
    setHistoryLoading(false)
  }
}

  // Open add product form
  const handleAddProduct = () => {
    setFormData(emptyProduct)
    setEditingId(null)
    setProductError('')
    setSuccessMessage('')
    setShowProductForm(true)
  }

  // Open edit product form
  const handleEditProduct = product => {
    setFormData({
      name: product.name || '',
      sku: product.sku || '',
      category: product.category || '',
      type: product.type || '',
      width: product.width ?? '',
      thickness: product.thickness ?? '',
      brand: product.brand || '',
      standardRollLength: product.standardRollLength ?? '',
      purchasePrice: product.purchasePrice ?? '',
      sellingPrice: product.sellingPrice ?? '',
      minimumStock: product.minimumStock ?? ''
    })

    setEditingId(product._id)
    setProductError('')
    setSuccessMessage('')
    setShowProductForm(true)
  }

  // Handle product form input changes
  const handleInputChange = event => {
    const { name, value } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: value
    }))
  }

  // Add or update product
  const handleProductSubmit = async event => {
    event.preventDefault()

    setSavingProduct(true)
    setProductError('')
    setSuccessMessage('')

    const numericFields = [
      'width',
      'thickness',
      'standardRollLength',
      'purchasePrice',
      'sellingPrice',
      'minimumStock'
    ]

    const productData = { ...formData }

    numericFields.forEach(field => {
      productData[field] = Number(productData[field])
    })

    try {
      const url = editingId
        ? `${API_URL}/api/products/${editingId}`
        : `${API_URL}/api/products`

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(productData)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.code === 11000
            ? 'This SKU already exists. Please use another SKU.'
            : data.message || 'Unable to save product.'
        )
      }

      setShowProductForm(false)
      setFormData(emptyProduct)
      setEditingId(null)

      setSuccessMessage(
        editingId
          ? 'Product updated successfully!'
          : 'Product added successfully!'
      )

      await loadProducts()
    } catch (error) {
      setProductError(error.message)
    } finally {
      setSavingProduct(false)
    }
  }

  // Deactivate product
  const handleDeactivateProduct = async productId => {
    const confirmed = window.confirm(
      'Are you sure you want to deactivate this product?'
    )

    if (!confirmed) return

    try {
      setProductError('')
      setSuccessMessage('')

      const response = await fetch(
        `${API_URL}/api/products/${productId}/deactivate`,
        { method: 'PATCH' }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to deactivate product.')
      }

      setSuccessMessage('Product deactivated successfully!')

      await loadProducts()
      await loadInactiveProducts()
    } catch (error) {
      setProductError(error.message)
    }
  }

  // Reactivate product
  const handleReactivateProduct = async productId => {
    try {
      setProductError('')
      setSuccessMessage('')

      const response = await fetch(
        `${API_URL}/api/products/${productId}/activate`,
        { method: 'PATCH' }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to reactivate product.')
      }

      setSuccessMessage('Product reactivated successfully!')

      await loadProducts()
      await loadInactiveProducts()
    } catch (error) {
      setProductError(error.message)
    }
  }

  // Search active products
  const filteredProducts = products.filter(product => {
    const search = searchTerm.toLowerCase()

    return (
      product.name?.toLowerCase().includes(search) ||
      product.sku?.toLowerCase().includes(search)
    )
  })

  // Open stock form
  const handleOpenStockForm = () => {
    setInventoryError('')
    setInventorySuccess('')

    setStockForm({
      productId: '',
      vendorName: '',
      purchasePrice: '',
      rolls: [{ ...emptyRollRow }]
    })

    setShowStockForm(true)
  }

  // Handle stock form fields
  const handleStockFieldChange = event => {
    const { name, value } = event.target

    setStockForm(previous => ({
      ...previous,
      [name]: value
    }))
  }

  // Handle individual roll fields
  const handleRollChange = (index, field, value) => {
    setStockForm(previous => ({
      ...previous,
      rolls: previous.rolls.map((roll, rollIndex) =>
        rollIndex === index
          ? { ...roll, [field]: value }
          : roll
      )
    }))
  }

  // Add another roll row
  const handleAddRollRow = () => {
    setStockForm(previous => ({
      ...previous,
      rolls: [...previous.rolls, { ...emptyRollRow }]
    }))
  }

  // Remove a roll row
  const handleRemoveRollRow = index => {
    setStockForm(previous => ({
      ...previous,
      rolls: previous.rolls.filter((_, rollIndex) => rollIndex !== index)
    }))
  }

  // Submit stock entry
  const handleStockSubmit = async event => {
    event.preventDefault()

    setSavingStock(true)
    setInventoryError('')
    setInventorySuccess('')

    try {
      const payload = {
        productId: stockForm.productId,
        vendorName: stockForm.vendorName.trim(),
        purchasePrice: Number(stockForm.purchasePrice),
        rolls: stockForm.rolls.map(roll => ({
          rollCode: roll.rollCode.trim(),
          originalLength: Number(roll.originalLength)
        }))
      }

      const response = await fetch(`${API_URL}/api/rolls`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to add stock.')
      }

      setShowStockForm(false)

      setStockForm({
        productId: '',
        vendorName: '',
        purchasePrice: '',
        rolls: [{ ...emptyRollRow }]
      })

      setInventorySuccess(data.message || 'Stock added successfully!')

      await loadInventory()
    } catch (error) {
      setInventoryError(error.message)
    } finally {
      setSavingStock(false)
    }
  }

  // Get available rolls for the selected product
  const availableRolls = rolls.filter(roll =>
    roll.status === 'Available' &&
    (roll.product?._id || roll.product) === selectedProductId
  )

  // Get selected roll details
  const selectedRoll = availableRolls.find(
    roll => roll._id === selectedRollId
  )

  // Calculate remaining length preview
  const numericCutLength = Number(cutLength)

  const previewRemainingLength = selectedRoll && cutLength !== ''
    ? Number(
        (Number(selectedRoll.remainingLength) - numericCutLength).toFixed(3)
      )
    : null

  // Handle product selection in cutting form
  const handleCutProductChange = event => {
    setSelectedProductId(event.target.value)
    setSelectedRollId('')
    setCutLength('')
    setCutError('')
    setCutSuccess('')
  }

  // Handle roll selection in cutting form
  const handleCutRollChange = event => {
    setSelectedRollId(event.target.value)
    setCutLength('')
    setCutError('')
    setCutSuccess('')
  }

  // Submit tape cutting operation
  const handleCutSubmit = async event => {
    event.preventDefault()

    setCutError('')
    setCutSuccess('')

    if (!selectedRollId) {
      setCutError('Please select a roll.')
      return
    }

    if (
      cutLength === '' ||
      !Number.isFinite(numericCutLength) ||
      numericCutLength <= 0
    ) {
      setCutError('Enter a valid cutting length greater than zero.')
      return
    }

    if (numericCutLength > Number(selectedRoll?.remainingLength || 0)) {
      setCutError(
        `Insufficient tape. Only ${selectedRoll?.remainingLength} metres remain.`
      )
      return
    }

    try {
      setSavingCut(true)

      const response = await fetch(
        `${API_URL}/api/rolls/${selectedRollId}/cut`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            cutLength: numericCutLength
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to complete tape cutting.')
      }

      setCutSuccess(
        `${data.message} ${data.rollCode}: ${data.cutLength} m cut, ${data.remainingLength} m remaining.`
      )

      setCutLength('')
      setSelectedRollId('')

      await loadInventory()
    } catch (error) {
      setCutError(error.message)
    } finally {
      setSavingCut(false)
    }
  }

  // Inventory page
  const renderInventory = () => (
    <>
      <div className="welcome-section">
        <div>
          <h1>Inventory Management</h1>
          <p>Track available tape rolls and their remaining lengths.</p>
        </div>

        <button
          className="primary-button"
          onClick={handleOpenStockForm}
        >
          <Plus size={16} /> Add New Stock
        </button>
      </div>

      {inventorySuccess && (
        <div style={successMessageStyle}>
          {inventorySuccess}
        </div>
      )}

      {inventoryError && (
        <div style={errorMessageStyle}>
          {inventoryError}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-heading">
            <p>Available Rolls</p>
            <div className="stat-icon" style={{ background: '#e5f7ef' }}>
              <Package size={19} />
            </div>
          </div>
          <h2>{inventorySummary.totalRolls}</h2>
          <small>Currently available rolls</small>
        </div>

        <div className="stat-card">
          <div className="stat-heading">
            <p>Total Stock Length</p>
            <div className="stat-icon" style={{ background: '#e8f0ff' }}>
              <Ruler size={19} />
            </div>
          </div>
          <h2>{Number(inventorySummary.totalLength || 0).toFixed(2)} m</h2>
          <small>Total remaining tape length</small>
        </div>

        <div className="stat-card">
          <div className="stat-heading">
            <p>Empty Rolls</p>
            <div className="stat-icon" style={{ background: '#fff3df' }}>
              <Layers size={19} />
            </div>
          </div>
          <h2>{inventorySummary.emptyRolls}</h2>
          <small>Fully consumed rolls</small>
        </div>

        <div className="stat-card">
          <div className="stat-heading">
            <p>Damaged Rolls</p>
            <div className="stat-icon" style={{ background: '#fdebea' }}>
              <AlertTriangle size={19} />
            </div>
          </div>
          <h2>{inventorySummary.damagedRolls}</h2>
          <small>Unusable stock rolls</small>
        </div>
      </div>

      {showStockForm && (
        <div className="panel stock-form" style={{ marginBottom: '20px' }}>
          <div className="panel-header">
            <div>
              <h3>Receive New Stock</h3>
              <span>Enter purchase details and individual roll information.</span>
            </div>

            <button
              type="button"
              className="icon-button"
              onClick={() => setShowStockForm(false)}
              disabled={savingStock}
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleStockSubmit}>
            <div style={formGridStyle}>
              <div>
                <label style={fieldLabelStyle}>Select Product *</label>
                <select
                  name="productId"
                  value={stockForm.productId}
                  onChange={handleStockFieldChange}
                  required
                  disabled={savingStock || productsLoading}
                  style={fieldInputStyle}
                >
                  <option value="" disabled>Choose a product</option>
                  {products.map(product => (
                    <option key={product._id} value={product._id}>
                      {product.name} ({product.sku})
                    </option>
                  ))}
                </select>

                {products.length === 0 && !productsLoading && (
                  <small style={{ color: '#dc2626' }}>
                    Add an active product before receiving stock.
                  </small>
                )}
              </div>

              <div>
                <label style={fieldLabelStyle}>Vendor Name *</label>
                <input
                  name="vendorName"
                  value={stockForm.vendorName}
                  onChange={handleStockFieldChange}
                  required
                  disabled={savingStock}
                  placeholder="Enter vendor name"
                  style={fieldInputStyle}
                />
              </div>

              <div>
                <label style={fieldLabelStyle}>Purchase Price (₹) *</label>
                <input
                  name="purchasePrice"
                  type="number"
                  min="0"
                  step="any"
                  value={stockForm.purchasePrice}
                  onChange={handleStockFieldChange}
                  required
                  disabled={savingStock}
                  placeholder="Enter purchase price"
                  style={fieldInputStyle}
                />
              </div>
            </div>

            <div style={sectionHeadingStyle}>
              <div>
                <h3 style={{ margin: 0 }}>Individual Roll Details</h3>
                <small style={{ color: '#64748b' }}>
                  Give each physical roll a unique code.
                </small>
              </div>

              <button
                type="button"
                onClick={handleAddRollRow}
                disabled={savingStock}
                className="primary-button"
              >
                <Plus size={15} /> Add Another Roll
              </button>
            </div>

            {stockForm.rolls.map((roll, index) => (
              <div key={index} style={rollRowStyle}>
                <div>
                  <label style={fieldLabelStyle}>
                    Roll Code {index + 1} *
                  </label>
                  <input
                    value={roll.rollCode}
                    onChange={event =>
                      handleRollChange(index, 'rollCode', event.target.value)
                    }
                    required
                    disabled={savingStock}
                    placeholder="Example: ROLL-001"
                    style={fieldInputStyle}
                  />
                </div>

                <div>
                  <label style={fieldLabelStyle}>
                    Original Length (metres) *
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    value={roll.originalLength}
                    onChange={event =>
                      handleRollChange(index, 'originalLength', event.target.value)
                    }
                    required
                    disabled={savingStock}
                    placeholder="Example: 50"
                    style={fieldInputStyle}
                  />
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => handleRemoveRollRow(index)}
                    disabled={savingStock || stockForm.rolls.length === 1}
                    className="icon-button"
                    title="Remove roll"
                    style={{ color: '#dc2626', padding: '10px' }}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}

            <div style={actionButtonsStyle}>
              <button
                type="submit"
                className="primary-button"
                disabled={savingStock || products.length === 0}
              >
                {savingStock ? 'Saving Stock...' : 'Save Stock'}
              </button>

              <button
                type="button"
                onClick={() => setShowStockForm(false)}
                disabled={savingStock}
                style={cancelButtonStyle}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="panel">
        <div className="panel-header">
          <div>
            <h3>Available Tape Rolls</h3>
            <span>{rolls.length} total roll records</span>
          </div>

          <button
            className="icon-button"
            onClick={loadInventory}
            title="Refresh inventory"
            disabled={inventoryLoading}
          >
            <RotateCcw size={17} />
          </button>
        </div>

        {inventoryLoading ? (
          <p>Loading inventory...</p>
        ) : rolls.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><Package size={30} /></div>
            <p>No inventory rolls have been added yet.</p>
            <p>Click Add New Stock to receive your first rolls.</p>
          </div>
        ) : (
          <div style={{ width: '100%', overflowX: 'auto' }}>
  <table
    style={{
      ...tableStyle,
      minWidth: '1100px',
      whiteSpace: 'nowrap'
    }}
  >
              <thead>
                <tr>
                  {[
                    'Roll Code',
                    'Product',
                    'SKU',
                    'Vendor',
                    'Original Length',
                    'Remaining Length',
                    'Status'
                  ].map(heading => (
                    <th key={heading} style={tableHeaderStyle}>{heading}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {rolls.map(roll => (
                  <tr key={roll._id}>
                    <td style={tableCellStyle}>{roll.rollCode}</td>
                    <td style={tableCellStyle}>
                      {roll.product?.name || 'Unknown product'}
                    </td>
                    <td style={tableCellStyle}>{roll.product?.sku || '—'}</td>
                    <td style={tableCellStyle}>{roll.vendorName || '—'}</td>
                    <td style={tableCellStyle}>
                      {Number(roll.originalLength).toFixed(2)} m
                    </td>
                    <td style={tableCellStyle}>
                      {Number(roll.remainingLength).toFixed(2)} m
                    </td>
                    <td style={tableCellStyle}>
                      <StatusBadge status={roll.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )

  // Tape Cutting page
  const renderTapeCutting = () => (
    <>
      <div className="welcome-section">
        <div>
          <h1>Tape Cutting</h1>
          <p>Record tape cutting operations and update individual roll lengths.</p>
        </div>

        <button
          className="icon-button"
          onClick={loadInventory}
          disabled={inventoryLoading || savingCut}
          title="Refresh rolls"
        >
          <RotateCcw size={18} />
        </button>
      </div>

      {cutSuccess && (
        <div style={successMessageStyle}>
          <CheckCircle size={18} style={{ flexShrink: 0 }} />
          <span>{cutSuccess}</span>
        </div>
      )}

      {cutError && (
        <div style={errorMessageStyle}>
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <span>{cutError}</span>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-heading">
            <p>Available Rolls</p>
            <div className="stat-icon" style={{ background: '#e5f7ef' }}>
              <Package size={19} />
            </div>
          </div>
          <h2>{inventorySummary.totalRolls}</h2>
          <small>Eligible for cutting</small>
        </div>

        <div className="stat-card">
          <div className="stat-heading">
            <p>Total Remaining Length</p>
            <div className="stat-icon" style={{ background: '#e8f0ff' }}>
              <Ruler size={19} />
            </div>
          </div>
          <h2>{Number(inventorySummary.totalLength || 0).toFixed(2)} m</h2>
          <small>Across available rolls</small>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h3>Record a Cutting Operation</h3>
            <span>Select a product, choose its roll and enter the cut length.</span>
          </div>
          <Scissors size={22} color="#294356" />
        </div>

        {inventoryLoading && rolls.length === 0 ? (
          <p>Loading available rolls...</p>
        ) : (
          <form onSubmit={handleCutSubmit}>
            <div style={formGridStyle}>
              <div>
                <label style={fieldLabelStyle}>Select Product *</label>
                <select
                  value={selectedProductId}
                  onChange={handleCutProductChange}
                  required
                  disabled={savingCut || productsLoading || inventoryLoading}
                  style={fieldInputStyle}
                >
                  <option value="">Choose a product</option>
                  {products.map(product => (
                    <option key={product._id} value={product._id}>
                      {product.name} ({product.sku})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={fieldLabelStyle}>Select Available Roll *</label>
                <select
                  value={selectedRollId}
                  onChange={handleCutRollChange}
                  required
                  disabled={
                    !selectedProductId ||
                    availableRolls.length === 0 ||
                    savingCut
                  }
                  style={fieldInputStyle}
                >
                  <option value="">
                    {!selectedProductId
                      ? 'Select a product first'
                      : availableRolls.length === 0
                        ? 'No available rolls'
                        : 'Choose a roll'}
                  </option>

                  {availableRolls.map(roll => (
                    <option key={roll._id} value={roll._id}>
                      {roll.rollCode} — {Number(roll.remainingLength).toFixed(2)} m remaining
                    </option>
                  ))}
                </select>

                {selectedProductId && availableRolls.length === 0 && (
                  <small style={{ color: '#dc2626' }}>
                    No available rolls for this product.
                  </small>
                )}
              </div>

              <div>
                <label style={fieldLabelStyle}>Cut Length (metres) *</label>
                <input
                  type="number"
                  min="0.001"
                  step="any"
                  value={cutLength}
                  onChange={event => {
                    setCutLength(event.target.value)
                    setCutError('')
                  }}
                  required
                  disabled={!selectedRoll || savingCut}
                  placeholder="Enter length to cut"
                  style={fieldInputStyle}
                />
              </div>
            </div>

            {selectedRoll && (
              <div style={{
                marginTop: '22px',
                padding: '18px',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '9px'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '15px'
                }}>
                  <Info size={18} color="#294356" />
                  <strong>Selected Roll Information</strong>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: '15px'
                }}>
                  <div>
                    <small style={mutedTextStyle}>Roll Code</small>
                    <h3 style={previewValueStyle}>{selectedRoll.rollCode}</h3>
                  </div>

                  <div>
                    <small style={mutedTextStyle}>Original Length</small>
                    <h3 style={previewValueStyle}>
                      {Number(selectedRoll.originalLength).toFixed(2)} m
                    </h3>
                  </div>

                  <div>
                    <small style={mutedTextStyle}>Current Remaining</small>
                    <h3 style={previewValueStyle}>
                      {Number(selectedRoll.remainingLength).toFixed(2)} m
                    </h3>
                  </div>

                  <div>
                    <small style={mutedTextStyle}>After Cutting</small>
                    <h3 style={{
                      ...previewValueStyle,
                      color:
                        cutLength !== '' &&
                        numericCutLength > 0 &&
                        numericCutLength <= Number(selectedRoll.remainingLength)
                          ? '#15803d'
                          : '#64748b'
                    }}>
                      {cutLength !== '' &&
                      Number.isFinite(numericCutLength) &&
                      numericCutLength > 0 &&
                      numericCutLength <= Number(selectedRoll.remainingLength)
                        ? `${Math.max(0, previewRemainingLength).toFixed(2)} m`
                        : '—'}
                    </h3>
                  </div>
                </div>

                {cutLength !== '' &&
                  Number.isFinite(numericCutLength) &&
                  numericCutLength > Number(selectedRoll.remainingLength) && (
                    <p style={{
                      color: '#b91c1c',
                      fontSize: '13px',
                      marginBottom: 0
                    }}>
                      The cutting length exceeds the available tape length.
                    </p>
                  )}
              </div>
            )}

            <div style={actionButtonsStyle}>
              <button
                type="submit"
                className="primary-button"
                disabled={
                  savingCut ||
                  !selectedRoll ||
                  cutLength === '' ||
                  !Number.isFinite(numericCutLength) ||
                  numericCutLength <= 0 ||
                  numericCutLength > Number(selectedRoll?.remainingLength || 0)
                }
              >
                <Scissors size={16} />
                {savingCut ? 'Processing Cut...' : 'Confirm Cutting'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedProductId('')
                  setSelectedRollId('')
                  setCutLength('')
                  setCutError('')
                  setCutSuccess('')
                }}
                disabled={savingCut}
                style={cancelButtonStyle}
              >
                Clear
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="panel" style={{ marginTop: '20px' }}>
        <div className="panel-header">
          <div>
            <h3>Available Rolls</h3>
            <span>Choose a roll above to record a cutting operation.</span>
          </div>
        </div>

        {inventoryLoading ? (
          <p>Refreshing inventory...</p>
        ) : rolls.filter(roll => roll.status === 'Available').length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><Scissors size={30} /></div>
            <p>No available rolls for cutting.</p>
            <p>Receive stock through the Inventory module first.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  {['Roll Code', 'Product', 'SKU', 'Remaining Length', 'Status'].map(item => (
                    <th key={item} style={tableHeaderStyle}>{item}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rolls
                  .filter(roll => roll.status === 'Available')
                  .map(roll => (
                    <tr key={roll._id}>
                      <td style={tableCellStyle}>{roll.rollCode}</td>
                      <td style={tableCellStyle}>
                        {roll.product?.name || 'Unknown product'}
                      </td>
                      <td style={tableCellStyle}>
                        {roll.product?.sku || '—'}
                      </td>
                      <td style={tableCellStyle}>
                        {Number(roll.remainingLength).toFixed(2)} m
                      </td>
                      <td style={tableCellStyle}>
                        <StatusBadge status={roll.status} />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )

// Stock History page
const renderStockHistory = () => {
  const filteredTransactions = stockTransactions.filter(transaction => {
    const search = historySearch.toLowerCase()

    const matchesSearch =
      transaction.rollCode?.toLowerCase().includes(search) ||
      transaction.product?.name?.toLowerCase().includes(search) ||
      transaction.product?.sku?.toLowerCase().includes(search) ||
      transaction.roll?.vendorName?.toLowerCase().includes(search)

    const matchesType =
      historyType === 'All' ||
      transaction.transactionType === historyType

    return matchesSearch && matchesType
  })

  return (
    <>
      <div className="welcome-section">
        <div>
          <h1>Stock History</h1>
          <p>Track all stock receipts and tape cutting operations.</p>
        </div>

        <button
          className="icon-button"
          onClick={loadStockHistory}
          disabled={historyLoading}
          title="Refresh history"
        >
          <RotateCcw size={18} />
        </button>
      </div>

      {historyError && (
        <div style={errorMessageStyle}>
          {historyError}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-heading">
            <p>Total Transactions</p>
            <div className="stat-icon" style={{ background: '#e8f0ff' }}>
              <History size={19} />
            </div>
          </div>
          <h2>{stockTransactions.length}</h2>
          <small>Recorded stock movements</small>
        </div>

        <div className="stat-card">
          <div className="stat-heading">
            <p>Stock Received</p>
            <div className="stat-icon" style={{ background: '#e5f7ef' }}>
              <Package size={19} />
            </div>
          </div>
          <h2>
            {stockTransactions.filter(
              item => item.transactionType === 'Received'
            ).length}
          </h2>
          <small>Receiving transactions</small>
        </div>

        <div className="stat-card">
          <div className="stat-heading">
            <p>Tape Cutting</p>
            <div className="stat-icon" style={{ background: '#fff3df' }}>
              <Scissors size={19} />
            </div>
          </div>
          <h2>
            {stockTransactions.filter(
              item => item.transactionType === 'Cut'
            ).length}
          </h2>
          <small>Cutting transactions</small>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h3>Transaction Records</h3>
            <span>{filteredTransactions.length} records found</span>
          </div>
        </div>

        <div style={{
          display: 'flex',
          gap: '12px',
          flexWrap: 'wrap',
          margin: '20px 0'
        }}>
          <div style={{ flex: '1', minWidth: '220px', position: 'relative' }}>
            <Search
              size={17}
              style={{
                position: 'absolute',
                left: '12px',
                top: '12px',
                color: '#64748b'
              }}
            />
            <input
              type="text"
              placeholder="Search roll code, product or vendor..."
              value={historySearch}
              onChange={event => setHistorySearch(event.target.value)}
              style={{
                ...fieldInputStyle,
                paddingLeft: '38px'
              }}
            />
          </div>

          <select
            value={historyType}
            onChange={event => setHistoryType(event.target.value)}
            style={{
              ...fieldInputStyle,
              width: '180px'
            }}
          >
            <option value="All">All Transactions</option>
            <option value="Received">Received</option>
            <option value="Cut">Cut</option>
          </select>
        </div>

        {historyLoading ? (
          <p>Loading stock history...</p>
        ) : filteredTransactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <History size={30} />
            </div>
            <p>No stock transactions found.</p>
            <p>Received stock and tape cutting records will appear here.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  {[
                    'Transaction',
                    'Product',
                    'SKU',
                    'Roll Code',
                    'Vendor',
                    'Previous Length',
                    'Quantity',
                    'Remaining Length',
                    'Date & Time'
                  ].map(heading => (
                    <th key={heading} style={tableHeaderStyle}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map(transaction => (
                  <tr key={transaction._id}>
                    <td style={tableCellStyle}>
                      <span style={{
                        display: 'inline-block',
                        padding: '5px 9px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '600',
                        background:
                          transaction.transactionType === 'Received'
                            ? '#dcfce7'
                            : '#fff3df',
                        color:
                          transaction.transactionType === 'Received'
                            ? '#166534'
                            : '#9a3412'
                      }}>
                        {transaction.transactionType}
                      </span>
                    </td>

                    <td style={tableCellStyle}>
                      {transaction.product?.name || 'Unknown'}
                    </td>

                    <td style={tableCellStyle}>
                      {transaction.product?.sku || '—'}
                    </td>

                    <td style={tableCellStyle}>
                      {transaction.rollCode}
                    </td>

                    <td style={tableCellStyle}>
                      {transaction.roll?.vendorName || '—'}
                    </td>

                    <td style={tableCellStyle}>
                      {Number(transaction.previousLength).toFixed(2)} m
                    </td>

                    <td style={tableCellStyle}>
                      {Number(transaction.quantity).toFixed(2)} m
                    </td>

                    <td style={tableCellStyle}>
                      <strong>
                        {Number(transaction.remainingLength).toFixed(2)} m
                      </strong>
                    </td>

                    <td style={tableCellStyle}>
                      {new Date(transaction.transactionDate).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}

  // Purchase History page
  const renderPurchaseHistory = () => {
    const purchaseRecords = rolls
      .slice()
      .sort(
        (a, b) =>
          new Date(b.purchaseDate) - new Date(a.purchaseDate)
      )
      const filteredPurchaseRecords = purchaseRecords.filter(roll => {
  const search = purchaseSearch.toLowerCase()

  return (
    roll.product?.name?.toLowerCase().includes(search) ||
    roll.product?.sku?.toLowerCase().includes(search) ||
    roll.rollCode?.toLowerCase().includes(search) ||
    roll.vendorName?.toLowerCase().includes(search)
  )
})

    const totalPurchaseLength = purchaseRecords.reduce(
      (total, roll) => total + Number(roll.originalLength || 0),
      0
    )

    const totalPurchaseValue = purchaseRecords.reduce(
      (total, roll) =>
        total +
        Number(roll.originalLength || 0) *
        Number(roll.purchasePrice || 0),
      0
    )

    return (
      <>
        <div className="welcome-section">
          <div>
            <h1>Purchase History</h1>
            <p>Track all stock purchases, supplier details and purchase costs.</p>
          </div>

          <button
            className="icon-button"
            type="button"
            onClick={loadInventory}
            disabled={inventoryLoading}
            title="Refresh purchase history"
          >
            <RotateCcw size={18} />
          </button>
        </div>

        {inventoryError && (
          <div style={errorMessageStyle}>
            {inventoryError}
          </div>
        )}

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-heading">
              <p>Total Purchases</p>
              <div className="stat-icon" style={{ background: '#e8f0ff' }}>
                <History size={19} />
              </div>
            </div>
            <h2>{purchaseRecords.length}</h2>
            <small>Individual rolls purchased</small>
          </div>

          <div className="stat-card">
            <div className="stat-heading">
              <p>Total Purchased Length</p>
              <div className="stat-icon" style={{ background: '#e5f7ef' }}>
                <Package size={19} />
              </div>
            </div>
            <h2>{totalPurchaseLength.toFixed(2)} m</h2>
            <small>Total original roll length</small>
          </div>

          <div className="stat-card">
            <div className="stat-heading">
              <p>Total Purchase Value</p>
              <div className="stat-icon" style={{ background: '#fff3df' }}>
                <Layers size={19} />
              </div>
            </div>
            <h2>₹{totalPurchaseValue.toFixed(2)}</h2>
            <small>Estimated total purchase cost</small>
          </div>
        </div>

        <div className="panel">
<div className="panel-header">
  <div>
    <h3>Purchase Records</h3>
    <span>{filteredPurchaseRecords.length} records found</span>
  </div>
</div>

<div style={{ margin: '20px 0' }}>
  <input
    type="text"
    placeholder="Search product, SKU, roll code or vendor..."
    value={purchaseSearch}
    onChange={e => setPurchaseSearch(e.target.value)}
    style={{
      ...fieldInputStyle,
      maxWidth: '400px'
    }}
  />
</div>

          {inventoryLoading ? (
            <p>Loading purchase history...</p>
          ) : filteredPurchaseRecords.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <History size={30} />
              </div>
              <p>No purchase records found.</p>
              <p>New stock purchases will appear here.</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    {[
                      'Purchase Date',
                      'Product',
                      'SKU',
                      'Roll Code',
                      'Vendor',
                      'Purchased Length',
                      'Price / Metre',
                      'Total Amount'
                    ].map(heading => (
                      <th key={heading} style={tableHeaderStyle}>
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {filteredPurchaseRecords.map(roll => (
                    <tr key={roll._id}>
                      <td style={tableCellStyle}>
                        {new Date(roll.purchaseDate).toLocaleString()}
                      </td>

                      <td style={tableCellStyle}>
                        {roll.product?.name || 'Unknown'}
                      </td>

                      <td style={tableCellStyle}>
                        {roll.product?.sku || '—'}
                      </td>

                      <td style={tableCellStyle}>
                        {roll.rollCode}
                      </td>

                      <td style={tableCellStyle}>
                        {roll.vendorName || '—'}
                      </td>

                      <td style={tableCellStyle}>
                        {Number(roll.originalLength).toFixed(2)} m
                      </td>

                      <td style={tableCellStyle}>
                        ₹{Number(roll.purchasePrice).toFixed(2)}
                      </td>

                      <td style={tableCellStyle}>
                        <strong>
                          ₹{(
                            Number(roll.originalLength) *
                            Number(roll.purchasePrice)
                          ).toFixed(2)}
                        </strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </>
    )
  }

  // Calculate low stock products
  const lowStockProducts = products.filter(product => {
    const minimumStock = Number(product.minimumStock || 0)

    const totalAvailableLength = rolls
      .filter(roll =>
        roll.status === 'Available' &&
        (roll.product?._id || roll.product) === product._id
      )
      .reduce(
        (total, roll) => total + Number(roll.remainingLength || 0),
        0
      )

    return minimumStock > 0 && totalAvailableLength <= minimumStock
  })

  // Dashboard
  const renderDashboard = () => (
    <>
      <div className="welcome-section">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Monitor your inventory, stock levels and warehouse activity.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setActivePage('Inventory')}
        >
          <Plus size={16} /> Add New Stock
        </button>
      </div>

      <div className="stats-grid">
        {[
          {
            title: 'Total Products',
            value: products.length,
            description: 'Active product records',
            icon: Boxes,
            color: '#e8f0ff'
          },
          {
            title: 'Total Rolls',
            value: inventorySummary.totalRolls,
            description: 'Available stock rolls',
            icon: Package,
            color: '#e5f7ef'
          },
          {
            title: 'Total Stock Length',
            value: `${Number(inventorySummary.totalLength || 0).toFixed(2)} m`,
            description: 'Remaining tape length',
            icon: Ruler,
            color: '#fff3df'
          },
          {
            title: 'Low Stock Items',
  value: lowStockProducts.length,
  description: 'Products requiring attention',
  icon: AlertTriangle,
  color: '#fdebea'
          }
        ].map(stat => {
          const Icon = stat.icon

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-heading">
                <p>{stat.title}</p>
                <div className="stat-icon" style={{ background: stat.color }}>
                  <Icon size={19} color="#294356" />
                </div>
              </div>
              <h2>{stat.value}</h2>
              <small>{stat.description}</small>
            </div>
          )
        })}
      </div>
      <div className="panel" style={{ marginBottom: '20px' }}>
  <div className="panel-header">
    <div>
      <h3>Low Stock Alerts</h3>
      <span>Products that have reached their minimum stock level.</span>
    </div>
    <AlertTriangle size={20} color="#e05a4f" />
  </div>

  {lowStockProducts.length === 0 ? (
    <div className="empty-state">
      <div className="empty-icon">
        <CheckCircle size={30} />
      </div>
      <p>No low stock alerts. All products are above their minimum stock levels.</p>
    </div>
  ) : (
    <div style={{ overflowX: 'auto' }}>
      <table style={tableStyle}>
        <thead>
          <tr>
            {['Product', 'SKU', 'Available Length', 'Minimum Stock', 'Status'].map(item => (
              <th key={item} style={tableHeaderStyle}>{item}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {lowStockProducts.map(product => {
            const availableLength = rolls
              .filter(roll =>
                roll.status === 'Available' &&
                (roll.product?._id || roll.product) === product._id
              )
              .reduce(
                (total, roll) => total + Number(roll.remainingLength || 0),
                0
              )

            return (
              <tr key={product._id}>
                <td style={tableCellStyle}>{product.name}</td>
                <td style={tableCellStyle}>{product.sku}</td>
                <td style={tableCellStyle}>
                  {availableLength.toFixed(2)} m
                </td>
                <td style={tableCellStyle}>
                  {Number(product.minimumStock).toFixed(2)} m
                </td>
                <td style={tableCellStyle}>
                  <span style={{ color: '#e05a4f', fontWeight: '600' }}>
                    Low Stock
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )}
</div>

      <div className="dashboard-grid">
        <div className="panel">
          <div className="panel-header">
            <h3>Recent Stock Movements</h3>
            <span>Latest activity</span>
          </div>

          {historyLoading ? (
  <div className="empty-state">
    <p>Loading recent stock movements...</p>
  </div>
) : historyError ? (
  <div className="empty-state">
    <p>{historyError}</p>
  </div>
) : stockTransactions.length === 0 ? (
  <div className="empty-state">
    <div className="empty-icon">
      <ArrowDownUp size={30} />
    </div>
    <p>No stock movements recorded yet.</p>
  </div>
) : (
  <div style={{ overflowX: 'auto' }}>
    <table style={tableStyle}>
      <thead>
        <tr>
          {['Type', 'Product', 'Roll Code', 'Quantity', 'Date & Time'].map(item => (
            <th key={item} style={tableHeaderStyle}>{item}</th>
          ))}
        </tr>
      </thead>

      <tbody>
        {stockTransactions.slice(0, 5).map(transaction => (
          <tr key={transaction._id}>
            <td style={tableCellStyle}>
              {transaction.transactionType}
            </td>
            <td style={tableCellStyle}>
              {transaction.product?.name || 'Unknown'}
            </td>
            <td style={tableCellStyle}>
              {transaction.rollCode}
            </td>
            <td style={tableCellStyle}>
              {Number(transaction.quantity).toFixed(2)} m
            </td>
            <td style={tableCellStyle}>
              {new Date(transaction.transactionDate).toLocaleString()}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>Inventory Status</h3>
            <span>Stock overview</span>
          </div>

          <div className="empty-state">
            <div className="empty-icon"><Layers size={30} /></div>
            <p>{inventorySummary.totalRolls} available rolls.</p>
            <p>{Number(inventorySummary.totalLength || 0).toFixed(2)} metres remaining.</p>
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: '20px' }}>
        <div className="panel-header">
          <h3>System Connection</h3>
          <span>Backend status</span>
        </div>
        <p style={{ fontSize: '13px', color: '#64748b' }}>{apiMessage}</p>
      </div>
    </>
  )

  // Products module
  const renderProducts = () => (
    <>
      <div className="panel">
        <div className="panel-header">
          <div>
            <h3>Product Management</h3>
            <span>{products.length} active products</span>
          </div>

          <button className="primary-button" onClick={handleAddProduct}>
            <Plus size={16} /> Add Product
          </button>
        </div>

        {successMessage && (
          <p style={{ color: 'green', margin: '12px 0' }}>{successMessage}</p>
        )}

        {productError && (
          <p style={{ color: 'red', margin: '12px 0' }}>{productError}</p>
        )}

        {showProductForm && (
          <div style={productFormStyle}>
            <div className="panel-header">
              <h3>{editingId ? 'Edit Product' : 'Add New Product'}</h3>
              <button
                type="button"
                className="icon-button"
                onClick={() => setShowProductForm(false)}
                aria-label="Close form"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleProductSubmit}>
              <div style={formGridStyle}>
                {[
                  ['name', 'Product Name', 'text'],
                  ['sku', 'SKU', 'text'],
                  ['category', 'Category', 'text'],
                  ['type', 'Tape Type', 'text'],
                  ['width', 'Width', 'number'],
                  ['thickness', 'Thickness', 'number'],
                  ['brand', 'Brand', 'text'],
                  ['standardRollLength', 'Standard Roll Length', 'number'],
                  ['purchasePrice', 'Purchase Price', 'number'],
                  ['sellingPrice', 'Selling Price', 'number'],
                  ['minimumStock', 'Minimum Stock', 'number']
                ].map(([name, label, type]) => (
                  <div key={name}>
                    <label htmlFor={name} style={fieldLabelStyle}>{label}</label>
                    <input
                      id={name}
                      name={name}
                      type={type}
                      value={formData[name]}
                      onChange={handleInputChange}
                      required
                      min={type === 'number' ? '0.01' : undefined}
                      step={type === 'number' ? 'any' : undefined}
                      disabled={savingProduct}
                      placeholder={`Enter ${label.toLowerCase()}`}
                      style={fieldInputStyle}
                    />
                  </div>
                ))}
              </div>

              <div style={actionButtonsStyle}>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={savingProduct}
                >
                  {savingProduct
                    ? 'Saving...'
                    : editingId
                      ? 'Update Product'
                      : 'Save Product'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  disabled={savingProduct}
                  style={cancelButtonStyle}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div style={{ margin: '20px 0' }}>
          <div style={{ position: 'relative', maxWidth: '350px' }}>
            <Search size={17} style={{
              position: 'absolute',
              left: '12px',
              top: '12px',
              color: '#64748b'
            }} />
            <input
              type="text"
              placeholder="Search by product name or SKU..."
              value={searchTerm}
              onChange={event => setSearchTerm(event.target.value)}
              style={{ ...fieldInputStyle, paddingLeft: '38px' }}
            />
          </div>
        </div>

        {productsLoading ? (
          <p>Loading products...</p>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><Boxes size={30} /></div>
            <p>
              {products.length === 0
                ? 'No products have been added yet.'
                : 'No matching products found.'}
            </p>
            <p>
              {products.length === 0
                ? 'Use Add Product to register your first tape product.'
                : 'Try searching with another product name or SKU.'}
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  {[
                    'Product Name',
                    'SKU',
                    'Category',
                    'Brand',
                    'Roll Length',
                    'Purchase Price',
                    'Actions'
                  ].map(heading => (
                    <th key={heading} style={tableHeaderStyle}>{heading}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map(product => (
                  <tr key={product._id}>
                    <td style={tableCellStyle}>{product.name}</td>
                    <td style={tableCellStyle}>{product.sku}</td>
                    <td style={tableCellStyle}>{product.category}</td>
                    <td style={tableCellStyle}>{product.brand}</td>
                    <td style={tableCellStyle}>{product.standardRollLength}</td>
                    <td style={tableCellStyle}>₹{product.purchasePrice}</td>
                    <td style={tableCellStyle}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => handleEditProduct(product)}
                          title="Edit product"
                          className="icon-button"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDeactivateProduct(product._id)}
                          title="Deactivate product"
                          className="icon-button"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel" style={{ marginTop: '20px' }}>
        <div className="panel-header">
          <div>
            <h3>Deactivated Products</h3>
            <span>{inactiveProducts.length} inactive products</span>
          </div>

          <button
            className="icon-button"
            onClick={loadInactiveProducts}
            title="Refresh deactivated products"
          >
            <RotateCcw size={17} />
          </button>
        </div>

        {inactiveLoading ? (
          <p>Loading deactivated products...</p>
        ) : inactiveProducts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><Boxes size={30} /></div>
            <p>No deactivated products found.</p>
            <p>Products you deactivate will appear here.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  {['Product Name', 'SKU', 'Category', 'Brand', 'Status', 'Action'].map(heading => (
                    <th key={heading} style={tableHeaderStyle}>{heading}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {inactiveProducts.map(product => (
                  <tr key={product._id}>
                    <td style={tableCellStyle}>{product.name}</td>
                    <td style={tableCellStyle}>{product.sku}</td>
                    <td style={tableCellStyle}>{product.category}</td>
                    <td style={tableCellStyle}>{product.brand}</td>
                    <td style={tableCellStyle}>
                      <span style={{ color: '#dc2626', fontWeight: '600' }}>
                        Deactivated
                      </span>
                    </td>
                    <td style={tableCellStyle}>
                      <button
                        className="primary-button"
                        onClick={() => handleReactivateProduct(product._id)}
                      >
                        <RotateCcw size={15} /> Reactivate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
  const filteredVendors = vendors.filter(vendor =>
  [
    vendor.name,
    vendor.contactPerson,
    vendor.phone,
    vendor.email,
    vendor.address
  ].some(value =>
    String(value || '')
      .toLowerCase()
      .includes(vendorSearch.toLowerCase())
  )
)
  // Vendors
const renderVendors = () => (
  <div>
    <div className="page-heading">
      <div>
        <h2>Vendor Management</h2>
        <p>Manage your suppliers and their contact information.</p>
      </div>

      <button
  className="primary-button"
  type="button"
  onClick={() => {
  setVendorForm({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: ''
  })
  setEditingVendorId(null)
  setShowVendorForm(true)
}}
>
  <Plus size={16} />
  Add Vendor
</button>
    </div>
    {showVendorForm && (
  <div className="panel" style={{ marginBottom: '20px' }}>
    <div className="panel-header">
      <h3>{editingVendorId ? 'Edit Vendor' : 'Add New Vendor'}</h3>
      <button
        type="button"
        className="icon-button"
        onClick={() => setShowVendorForm(false)}
      >
        <X size={18} />
      </button>
    </div>

    <form
      onSubmit={handleVendorSubmit}
      style={productFormStyle}
    >
      <div style={formGridStyle}>
        <div>
          <label style={fieldLabelStyle}>Vendor Name *</label>
          <input
            style={fieldInputStyle}
            value={vendorForm.name}
            onChange={e => setVendorForm({
              ...vendorForm,
              name: e.target.value
            })}
            required
          />
        </div>

        <div>
          <label style={fieldLabelStyle}>Contact Person</label>
          <input
            style={fieldInputStyle}
            value={vendorForm.contactPerson}
            onChange={e => setVendorForm({
              ...vendorForm,
              contactPerson: e.target.value
            })}
          />
        </div>

        <div>
          <label style={fieldLabelStyle}>Phone Number *</label>
          <input
            type="tel"
            style={fieldInputStyle}
            value={vendorForm.phone}
            onChange={e => setVendorForm({
              ...vendorForm,
              phone: e.target.value
            })}
            required
          />
        </div>

        <div>
          <label style={fieldLabelStyle}>Email Address</label>
          <input
            type="email"
            style={fieldInputStyle}
            value={vendorForm.email}
            onChange={e => setVendorForm({
              ...vendorForm,
              email: e.target.value
            })}
          />
        </div>

        <div>
          <label style={fieldLabelStyle}>Address</label>
          <textarea
            style={fieldInputStyle}
            value={vendorForm.address}
            onChange={e => setVendorForm({
              ...vendorForm,
              address: e.target.value
            })}
            rows={3}
          />
        </div>
      </div>

      <div style={actionButtonsStyle}>
        <button type="submit" className="primary-button">
          Save Vendor
        </button>

        <button
          type="button"
          style={cancelButtonStyle}
          onClick={() => setShowVendorForm(false)}
        >
          Cancel
        </button>
      </div>
    </form>
  </div>
)}

    <div className="panel">
     <div className="panel-header">
  <h3>All Vendors</h3>

  <input
    type="text"
    placeholder="Search vendors..."
    value={vendorSearch}
    onChange={e => setVendorSearch(e.target.value)}
    style={{
      ...fieldInputStyle,
      maxWidth: '260px'
    }}
  />
</div>

      {filteredVendors.length === 0 ? (
  <div className="empty-state">
    <div className="empty-icon">
      <Truck size={30} />
    </div>
    <p>No vendors added yet.</p>
    <p>Start by adding your first supplier.</p>
  </div>
) : (
  <div style={{ overflowX: 'auto' }}>
    <table style={tableStyle}>
      <thead>
        <tr>
         {['Vendor Name', 'Contact Person', 'Phone', 'Email', 'Address', 'Actions'].map(item => (
  <th key={item} style={tableHeaderStyle}>{item}</th>
))}
        </tr>
      </thead>

      <tbody>
       {filteredVendors.map(vendor => (
  <tr key={vendor._id}>
    <td style={tableCellStyle}>{vendor.name}</td>
    <td style={tableCellStyle}>{vendor.contactPerson || '—'}</td>
    <td style={tableCellStyle}>{vendor.phone}</td>
    <td style={tableCellStyle}>{vendor.email || '—'}</td>
    <td style={tableCellStyle}>{vendor.address || '—'}</td>

    <td style={tableCellStyle}>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          type="button"
          className="icon-button"
          title="Edit Vendor"
          onClick={() => handleEditVendor(vendor)}
        >
          <Pencil size={16} />
        </button>

        <button
          type="button"
          className="icon-button"
          title="Delete Vendor"
          onClick={() => handleDeleteVendor(vendor._id)}
          style={{ color: '#dc2626' }}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </td>
  </tr>
))}
      </tbody>
    </table>
  </div>
)}
    </div>
  </div>
)

  // Settings page
  const renderSettings = () => (
    <>
      <div className="welcome-section">
        <div>
          <h1>Application Settings</h1>
          <p>Manage your company profile and application preferences.</p>
        </div>
      </div>

      <form
        onSubmit={e => {
          e.preventDefault()

          try {
            localStorage.setItem(
              'motobondSettings',
              JSON.stringify(companySettings)
            )

            alert('Settings saved successfully!')
          } catch {
            alert('Unable to save settings in this browser.')
          }
        }}
      >
        <div className="panel">
          <div className="panel-header">
            <div>
              <h3>Company Profile</h3>
              <span>Manage your business information</span>
            </div>
            <Settings size={22} />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label style={fieldLabelStyle}>Company Name</label>
              <input
                style={fieldInputStyle}
                value={companySettings.companyName}
                onChange={e =>
                  setCompanySettings({
                    ...companySettings,
                    companyName: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="form-group">
              <label style={fieldLabelStyle}>Email Address</label>
              <input
                type="email"
                style={fieldInputStyle}
                value={companySettings.email}
                onChange={e =>
                  setCompanySettings({
                    ...companySettings,
                    email: e.target.value
                  })
                }
                placeholder="company@example.com"
              />
            </div>

            <div className="form-group">
              <label style={fieldLabelStyle}>Phone Number</label>
              <input
                style={fieldInputStyle}
                value={companySettings.phone}
                onChange={e =>
                  setCompanySettings({
                    ...companySettings,
                    phone: e.target.value
                  })
                }
                placeholder="Enter phone number"
              />
            </div>

            <div className="form-group">
              <label style={fieldLabelStyle}>Business Address</label>
              <input
                style={fieldInputStyle}
                value={companySettings.address}
                onChange={e =>
                  setCompanySettings({
                    ...companySettings,
                    address: e.target.value
                  })
                }
                placeholder="Enter business address"
              />
            </div>
          </div>
        </div>

        <div className="panel" style={{ marginTop: '20px' }}>
          <div className="panel-header">
            <div>
              <h3>General Preferences</h3>
              <span>Configure application preferences</span>
            </div>
            <Settings size={22} />
          </div>

          <div style={{ maxWidth: '350px' }}>
            <label style={fieldLabelStyle}>Default Currency</label>

            <select
              style={fieldInputStyle}
              value={companySettings.currency}
              onChange={e =>
                setCompanySettings({
                  ...companySettings,
                  currency: e.target.value
                })
              }
            >
              <option value="INR">Indian Rupee (₹)</option>
              <option value="USD">US Dollar ($)</option>
              <option value="EUR">Euro (€)</option>
            </select>
          </div>
        </div>

        <div className="panel" style={{ marginTop: '20px' }}>
          <div className="panel-header">
            <div>
              <h3>Notification Preferences</h3>
              <span>Manage application alerts</span>
            </div>
            <Bell size={22} />
          </div>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '18px'
          }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <input
                type="checkbox"
                checked={companySettings.emailNotifications}
                onChange={e =>
                  setCompanySettings({
                    ...companySettings,
                    emailNotifications: e.target.checked
                  })
                }
              />
              Email notification preference
            </label>

            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <input
                type="checkbox"
                checked={companySettings.lowStockNotifications}
                onChange={e =>
                  setCompanySettings({
                    ...companySettings,
                    lowStockNotifications: e.target.checked
                  })
                }
              />
              Low stock notification preference
            </label>
          </div>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          marginTop: '20px'
        }}>
          <button
            type="submit"
            className="primary-button"
          >
            <CheckCircle size={17} />
            Save Settings
          </button>
        </div>
      </form>
    </>
  )

  // Company Landing Page
  const renderLandingPage = () => (
    <div className="company-landing">

      <nav className="landing-nav">
        <div className="landing-brand">
          <span className="landing-logo">M</span>
          <div>
            <h2>MOTOBOND</h2>
            <p>INDUSTRIES</p>
          </div>
        </div>

        <div className="landing-nav-links">
          <a href="#home">Home</a>
          <a href="#products">Products</a>
          <a href="#industries">Industries</a>
          <a href="#capabilities">Capabilities</a>
          <a href="#contact">Contact</a>
        </div>

        <button
          className="landing-portal-button"
          onClick={() => {
            setShowLandingPage(false)
            window.history.pushState({}, '', '/')
            setActivePortal('Admin')
            setActivePage('Dashboard')
          }}
        >
          Open Portal
        </button>
      </nav>

      <section className="landing-hero" id="home">
        <div className="landing-hero-content">
          <span className="landing-eyebrow">
            INDUSTRIAL ADHESIVE TAPE SOLUTIONS
          </span>

          <h1>
            Reliable Tape Solutions
            <span> For Every Industry.</span>
          </h1>

          <p>
            Motobond Industries delivers industrial tape solutions
            designed to support manufacturing, packaging and
            everyday business applications.
          </p>

          <div className="landing-hero-actions">
            <a href="#products" className="landing-primary-button">
              Explore Products
            </a>

            <a href="#contact" className="landing-secondary-button">
              Contact Us
            </a>
          </div>
        </div>

        <div className="landing-hero-visual">
          <div className="landing-visual-card">
            <span>INDUSTRIAL</span>
            <h2>Adhesive Tape</h2>
            <p>Quality • Performance • Reliability</p>
            <div className="landing-tape-roll"></div>
          </div>
        </div>
      
      </section>

      {/* Products Section */}
      <section className="landing-section" id="products">
        <div className="landing-section-heading">
          <span>OUR PRODUCTS</span>
          <h2>Explore Our Tape Categories</h2>
          <p>
            Discover the adhesive tape products available from
            Motobond Industries.
          </p>
        </div>

        <div className="landing-product-grid">
          {[
            {
              name: 'Packaging Tapes',
              description: 'Tape solutions for packaging and carton sealing.'
            },
            {
              name: 'Masking Tapes',
              description: 'Tape solutions for masking and surface protection.'
            },
            {
              name: 'Double-Sided Tapes',
              description: 'Adhesive solutions for bonding and mounting.'
            },
            {
              name: 'Specialty Tapes',
              description: 'Tape products for different industrial applications.'
            }
          ].map((item, index) => (
            <div className="landing-product-card" key={index}>
              <div className="landing-product-number">
                0{index + 1}
              </div>
              <h3>{item.name}</h3>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      
      </section>

      {/* Industries Section */}
      <section className="landing-section landing-industries" id="industries">
        <div className="landing-section-heading">
          <span>INDUSTRIES WE SERVE</span>
          <h2>Supporting Businesses Across Industries</h2>
          <p>
            Our tape solutions support a wide range of industrial
            and commercial applications.
          </p>
        </div>

        <div className="landing-industry-grid">
          {[
            'Automotive',
            'Packaging & Logistics',
            'Manufacturing',
            'Construction',
            'Electrical & Electronics',
            'General Industrial'
          ].map((industry, index) => (
            <div className="landing-industry-card" key={index}>
              <span>0{index + 1}</span>
              <h3>{industry}</h3>
            </div>
          ))}
        </div>
      
      </section>

      {/* Capabilities Section */}
      <section className="landing-section" id="capabilities">
        <div className="landing-section-heading">
          <span>OUR CAPABILITIES</span>
          <h2>Built Around Quality and Reliability</h2>
          <p>
            We focus on delivering dependable tape solutions
            through consistent processes and customer support.
          </p>
        </div>

        <div className="landing-capability-grid">
          <div className="landing-capability-card">
            <h3>Product Variety</h3>
            <p>
              A range of adhesive tape categories for different
              business and industrial requirements.
            </p>
          </div>

          <div className="landing-capability-card">
            <h3>Inventory Management</h3>
            <p>
              Organized stock tracking to support product
              availability and efficient operations.
            </p>
          </div>

          <div className="landing-capability-card">
            <h3>Precision Cutting</h3>
            <p>
              Roll-level tracking and tape cutting management
              for specified length requirements.
            </p>
          </div>

          <div className="landing-capability-card">
            <h3>Customer Support</h3>
            <p>
              Support for product enquiries and business
              requirements.
            </p>
          </div>
        </div>
     
      </section>

      {/* Contact and Enquiry Section */}
      <section className="landing-section landing-contact" id="contact">
        <div className="landing-contact-info">
          <span>GET IN TOUCH</span>
          <h2>Let's Discuss Your Requirements</h2>
          <p>
            Contact Motobond Industries for product information
            and business enquiries.
          </p>

          <div className="landing-contact-detail">
            <strong>Email</strong>
            <p>Contact us through your company email.</p>
          </div>

          <div className="landing-contact-detail">
            <strong>Phone</strong>
            <p>Contact us through your business phone number.</p>
          </div>

          <div className="landing-contact-detail">
            <strong>Address</strong>
            <p>Motobond Industries</p>
          </div>
        </div>

        <form
          className="landing-enquiry-form"
          onSubmit={event => {
            event.preventDefault()
            alert('Thank you for your enquiry!')
            event.target.reset()
          }}
        >
          <h3>Send an Enquiry</h3>

          <label htmlFor="enquiry-name">Your Name</label>
          <input
            id="enquiry-name"
            type="text"
            placeholder="Enter your name"
            required
          />

          <label htmlFor="enquiry-email">Email Address</label>
          <input
            id="enquiry-email"
            type="email"
            placeholder="Enter your email"
            required
          />

          <label htmlFor="enquiry-phone">Phone Number</label>
          <input
            id="enquiry-phone"
            type="tel"
            placeholder="Enter your phone number"
          />

          <label htmlFor="enquiry-message">Your Requirement</label>
          <textarea
            id="enquiry-message"
            rows={4}
            placeholder="Tell us what you are looking for..."
            required
          />

          <button type="submit" className="landing-primary-button">
            Submit Enquiry
          </button>
        </form>

      </section>

      {/* Company Footer */}
      <footer className="landing-footer">
        <div className="landing-footer-brand">
          <h2>MOTOBOND INDUSTRIES</h2>
          <p>
            Industrial adhesive tape solutions for businesses
            across different industries.
          </p>
        </div>

        <div className="landing-footer-links">
          <a href="#home">Home</a>
          <a href="#products">Products</a>
          <a href="#industries">Industries</a>
          <a href="#capabilities">Capabilities</a>
          <a href="#contact">Contact</a>
        </div>

        <div className="landing-footer-bottom">
          <p>© {new Date().getFullYear()} Motobond Industries. All rights reserved.</p>
        </div>
      </footer>

    </div>
  )


  // Other modules
  const renderModule = () => {
    if (activePage === 'Dashboard') return renderDashboard()
    if (activePage === 'Products') return renderProducts()
    if (activePage === 'Inventory') return renderInventory()
    if (activePage === 'Tape Cutting') return renderTapeCutting()
    if (activePage === 'Stock History') return renderStockHistory()
    if (activePage === 'Vendors') return renderVendors()
    if (activePage === 'Purchase History') return renderPurchaseHistory()
    if (activePage === 'Settings') return renderSettings()

    return (
      <div className="panel">
        <div className="panel-header">
          <h3>{activePage} Management</h3>
          <span>Motobond Industries</span>
        </div>

        <div className="empty-state">
          <div className="empty-icon">
            {activePage === 'Vendors' && <Truck size={30} />}
            {activePage === 'Stock History' && <History size={30} />}
            {activePage === 'Settings' && <Settings size={30} />}
          </div>
          <p>{moduleDescriptions[activePage]}</p>
          <p>This module is ready for development.</p>
        </div>
      </div>
    )
  }

    if (showLandingPage) return renderLandingPage()

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">M</div>
          <div>
            <h2>MOTOBOND</h2>
            <p>INDUSTRIES</p>
          </div>
        </div>

        <p className="nav-label">MAIN MENU</p>

        <nav className="nav-menu">
          {navigation.map(item => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                className={`nav-item ${activePage === item.name ? 'active' : ''}`}
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={18} />
                {item.name}
              </button>
            )
          })}
        </nav>

<button
  type="button"
  className="nav-item"
  style={{ marginTop: '16px', border: '1px solid #526575' }}
  onClick={() => setShowLandingPage(true)}
>
  <span>Company Landing Page</span>
</button>

        
        <button
  type="button"
  className="nav-item"
  style={{ marginTop: '16px', border: '1px solid #526575' }}
 onClick={() => {
  const nextPortal =
    activePortal === 'Admin' ? 'Employee' : 'Admin'

  const nextUrl =
    nextPortal === 'Employee'
      ? `${window.location.pathname}?portal=employee`
      : window.location.pathname

  window.history.pushState({}, '', nextUrl)

  setActivePortal(nextPortal)
  setActivePage(
    nextPortal === 'Employee' ? 'Inventory' : 'Dashboard'
  )
}}
>
  {activePortal === 'Admin'
    ? 'Open Employee Portal'
    : 'Return to Admin Portal'}
</button>

        <div className="sidebar-footer">
          <p>Motobond Industries</p>
          <p>Inventory Management System</p>
          <p>Version 1.0.0</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h3>{activePage}</h3>
            <p>Motobond Industries / {activePage}</p>
          </div>

          <div className="admin-profile">
            <button className="icon-button" aria-label="Search">
              <Search size={19} />
            </button>

            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>

            <div className="profile-icon">
  {activePortal === 'Admin' ? 'A' : 'E'}
</div>

            <div className="profile-text">
  {activePortal === 'Admin' ? 'Administrator' : 'Employee'}
  <small>{activePortal} Portal</small>
</div>
          </div>
        </header>

        <section className="content-area">
          {renderModule()}
        </section>
      </main>
    </div>
  )
}

// Reusable status badge
function StatusBadge({ status }) {
  const colors = status === 'Available'
    ? { background: '#dcfce7', color: '#166534' }
    : status === 'Damaged'
      ? { background: '#fee2e2', color: '#b91c1c' }
      : { background: '#f1f5f9', color: '#475569' }

  return (
    <span style={{
      ...colors,
      padding: '5px 9px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '600'
    }}>
      {status}
    </span>
  )
}

// Shared styles
const fieldLabelStyle = {
  display: 'block',
  fontSize: '13px',
  fontWeight: '600',
  marginBottom: '7px'
}

const fieldInputStyle = {
  width: '100%',
  padding: '11px',
  border: '1px solid #cbd5e1',
  borderRadius: '6px',
  boxSizing: 'border-box',
  background: 'white'
}

const tableHeaderStyle = {
  padding: '12px',
  borderBottom: '1px solid #e2e8f0',
  whiteSpace: 'nowrap'
}

const tableCellStyle = {
  padding: '12px',
  borderBottom: '1px solid #e2e8f0'
}

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
  textAlign: 'left',
  minWidth: '750px'
}

const cancelButtonStyle = {
  padding: '10px 18px',
  border: '1px solid #cbd5e1',
  borderRadius: '6px',
  background: 'white',
  cursor: 'pointer'
}

const formGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '15px',
  marginTop: '20px'
}

const sectionHeadingStyle = {
  marginTop: '25px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '10px'
}

const rollRowStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: '12px',
  alignItems: 'end',
  background: '#f8fafc',
  padding: '15px',
  borderRadius: '8px',
  marginTop: '12px'
}

const actionButtonsStyle = {
  display: 'flex',
  gap: '10px',
  marginTop: '22px',
  flexWrap: 'wrap'
}

const productFormStyle = {
  background: '#f8fafc',
  padding: '20px',
  borderRadius: '10px',
  margin: '20px 0'
}

const successMessageStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  padding: '12px',
  marginBottom: '15px',
  background: '#dcfce7',
  color: '#166534',
  borderRadius: '7px'
}

const errorMessageStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  padding: '12px',
  marginBottom: '15px',
  background: '#fee2e2',
  color: '#b91c1c',
  borderRadius: '7px'
}

const mutedTextStyle = {
  color: '#64748b',
  fontSize: '12px'
}

const previewValueStyle = {
  margin: '6px 0 0',
  fontSize: '18px'
}

export default App
