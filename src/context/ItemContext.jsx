import { createContext, useState, useContext } from "react";

const ItemContext = createContext();

export const ItemProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [ingredients, setIngredients] = useState([]);

  const addIngredients = (newIngredients) => {
    setIngredients((prev) => {
      const unique = newIngredients.filter(
        (ing) => !prev.includes(ing.toLowerCase())
      );
      return [...prev, ...unique.map((i) => i.toLowerCase())];
    });
  };

  const addProduct = (product) => {
    const id = items.length + 1;
    const newProduct = { ...product, id, type: "product" };
    setItems([...items, newProduct]);
    return newProduct;
  };

  return (
    <ItemContext.Provider
      value={{ items, ingredients, addProduct, addIngredients }}
    >
      {children}
    </ItemContext.Provider>
  );
};

export const useItems = () => useContext(ItemContext);
