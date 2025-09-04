import React, { useEffect, useMemo, useRef, useState } from "react";

// تغيّر العملة بسهولة من هنا (مثلاً "USD" أو "IQD")
const CURRENCY = "USD";
const fmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: CURRENCY,
  minimumFractionDigits: 2,
});

const STORAGE_KEY = "shopping-items.v1";

function App() {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [itemName, setItemName] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [alert, setAlert] = useState("");

  const nameInputRef = useRef(null);

  // خزّن التغييرات
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  // فوكَس أوتوماتيك على حقل الاسم
  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  // رسالة تنبيه مؤقتة
  useEffect(() => {
    if (!alert) return;
    const t = setTimeout(() => setAlert(""), 2500);
    return () => clearTimeout(t);
  }, [alert]);

  const total = useMemo(
    () => items.reduce((sum, it) => sum + Number(it.price || 0), 0),
    [items]
  );

  const norm = (s) => s.trim().toLowerCase();

  const getPriceColor = (price) => {
    if (price < 20) return "price-low";
    if (price <= 50) return "price-medium";
    return "price-high";
  };

  const addItem = () => {
    const n = norm(itemName);
    const p = parseFloat(itemPrice);

    if (!n || !itemPrice) {
      setAlert("يرجى ملء جميع الحقول");
      return;
    }
    if (Number.isNaN(p) || p <= 0) {
      setAlert("يرجى إدخال سعر صحيح");
      return;
    }
    const exists = items.some((it) => norm(it.name) === n);
    if (exists) {
      setAlert("هذا العنصر موجود مسبقًا في القائمة");
      return;
    }

    const id = (typeof crypto !== "undefined" && crypto.randomUUID)
      ? crypto.randomUUID()
      : String(Date.now());

    setItems((prev) => [...prev, { id, name: itemName.trim(), price: p }]);
    setItemName("");
    setItemPrice("");
    nameInputRef.current?.focus();
  };

  const deleteItem = (id) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const startEditing = (item) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditPrice(String(item.price));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditPrice("");
  };

  const saveEdit = () => {
    const n = norm(editName);
    const p = parseFloat(editPrice);

    if (!n || !editPrice) {
      setAlert("يرجى ملء جميع الحقول");
      return;
    }
    if (Number.isNaN(p) || p <= 0) {
      setAlert("يرجى إدخال سعر صحيح");
      return;
    }
    const exists = items.some(
      (it) => it.id !== editingId && norm(it.name) === n
    );
    if (exists) {
      setAlert("هذا العنصر موجود مسبقًا");
      return;
    }

    setItems((prev) =>
      prev.map((it) =>
        it.id === editingId ? { ...it, name: editName.trim(), price: p } : it
      )
    );
    cancelEdit();
  };

  const clearAll = () => {
    if (confirm("متأكد تريد تمسح القائمة بالكامل؟")) {
      setItems([]);
    }
  };

  // اختصارات كيبورد
  const onNameKeyDown = (e) => {
    if (e.key === "Enter") addItem();
  };
  const onPriceKeyDown = (e) => {
    if (e.key === "Enter") addItem();
  };
  const onEditKeyDown = (e) => {
    if (e.key === "Enter") saveEdit();
    if (e.key === "Escape") cancelEdit();
  };

  return (
    <div className="container">
      <div className="header">
        <h1>
          <i className="fas fa-shopping-cart" /> قائمة التسوّق الذكية
        </h1>
        <div className="total-price">المجموع: {fmt.format(total)}</div>
      </div>

      <div className="form-container">
        <div className="input-group">
          <label className="sr-only" htmlFor="name">اسم العنصر</label>
          <input
            id="name"
            ref={nameInputRef}
            type="text"
            placeholder="اسم العنصر"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            onKeyDown={onNameKeyDown}
          />
          <label className="sr-only" htmlFor="price">السعر</label>
          <input
            id="price"
            type="number"
            placeholder={`السعر (${CURRENCY})`}
            value={itemPrice}
            onChange={(e) => setItemPrice(e.target.value)}
            onKeyDown={onPriceKeyDown}
            min="0"
            step="0.01"
          />
          <button onClick={addItem}>
            <i className="fas fa-plus" /> إضافة
          </button>
          {items.length > 0 && (
            <button className="clear-btn" onClick={clearAll} title="مسح الكل">
              <i className="fas fa-broom" /> مسح الكل
            </button>
          )}
        </div>
      </div>

      {alert && <div className="alert">{alert}</div>}

      <div className="items-list">
        {items.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-shopping-basket"></i>
            <p>قائمة التسوّق فارغة</p>
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="fade-in">
              <div className="item">
                <div className="item-details">
                  <div className="item-name">{item.name}</div>
                  <div className={`item-price ${getPriceColor(item.price)}`}>
                    {fmt.format(item.price)}
                  </div>
                </div>
                <div className="item-actions">
                  <button
                    className="edit-btn"
                    onClick={() => startEditing(item)}
                    title="تعديل"
                  >
                    <i className="fas fa-edit"></i>
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => deleteItem(item.id)}
                    title="حذف"
                  >
                    <i className="fas fa-trash"></i>
                  </button>
                </div>
              </div>

              {editingId === item.id && (
                <div className="edit-form fade-in">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={onEditKeyDown}
                    placeholder="اسم العنصر"
                  />
                  <input
                    type="number"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    onKeyDown={onEditKeyDown}
                    placeholder={`السعر (${CURRENCY})`}
                    min="0"
                    step="0.01"
                  />
                  <div className="edit-buttons">
                    <button className="save-btn" onClick={saveEdit}>
                      <i className="fas fa-check"></i> حفظ
                    </button>
                    <button className="cancel-btn" onClick={cancelEdit}>
                      <i className="fas fa-times"></i> إلغاء
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
