import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import './App.css';
import type { TProduct, TProductResponse } from './types/Product';
import { useDebounce } from './useDebounce';


// Create an Auto Suggestion Box in Vanilla JS
// Create a suggestion area bottom to the input box that shows the suggestion list.
// The list is visible when the input box is in focus or when user types, it hides when the input box is blurred
// getSuggestions(text); method will act as mock server and will return random text based on the inputs with 0 - 200 millisceond latency and may fail.
// if a suggestion is clicked, populate the input box with its value and bring input box in focus

function App() {
  const abortControllerRef = useRef<AbortController | null>(null);
  const autosuggestionRef = useRef<HTMLDivElement | null>(null);

  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [suggestions, setSuggestions] = useState<TProduct[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<TProduct | null>(null);
  const [query, setQuery] = useState<string>('');

  const searchProducts = async (query: string) => {
    abortControllerRef.current?.abort();

    if (!query) {
      setSuggestions([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    abortControllerRef.current = new AbortController();
    const { signal } = abortControllerRef.current;

    setIsLoading(true);

    try {
      const response = await fetch(`https://dummyjson.com/products/search?q=${query}`, {
        signal
      });

      const data = await response.json() as TProductResponse;

      setSuggestions(data.products ?? []);
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchInputFocus = () => {
    setShowSuggestions(true);
  };

  // const handleSearchInputBlurred = () => {
  //   setShowSuggestions(false);
  // };

  const optimalSearchProducts = useDebounce((query) => {
    searchProducts(query);
  }, 300);

  const handleSearchInput = async (e: FormEvent<HTMLInputElement>) => {
    const value = e.currentTarget.value;
    setQuery(value);
    optimalSearchProducts(value);
  };

  const handleAutosuggestionClick = (e: MouseEvent<HTMLDivElement>) => {
    const ele = e.target as HTMLElement;

    const listIdEle = ele.closest('[data-list-id]');

    if (!listIdEle) {
      return;
    }

    const listId = listIdEle.getAttribute('data-list-id');

    if (!listId) {
      return;
    }

    console.log({ listId });

    const suggestion = suggestions.find((suggestion) => suggestion.id == listId);

    if (!suggestion) {
      return;
    }

    setSelectedProduct(suggestion);
    setQuery(suggestion.title);
    setSuggestions([]);
    setShowSuggestions(false);
  };

  useEffect(() => {
    window.addEventListener('click', e => {
      const ele = e.target as HTMLElement;
      const isAutosuggestion = ele.closest('.autosuggestion') === autosuggestionRef.current;

      if (isAutosuggestion) {
        return;
      }

      setShowSuggestions(false);
    });

    return () => {
      window.removeEventListener('click', () => { });
    };
  }, []);

  return (
    <main>
      <div className='autosuggestion' ref={autosuggestionRef} onClick={handleAutosuggestionClick}>
        <input value={query} className='search' onFocus={handleSearchInputFocus} onInput={(e) => handleSearchInput(e)} />
        {
          showSuggestions && <div className='suggestion'>
            <ul className='suggestion__list'>
              {
                suggestions.map((suggestion) => <li key={suggestion.id} className='suggestion__list__item' data-list-id={suggestion.id}>{suggestion.title}</li>)
              }
            </ul>
          </div>
        }
      </div>
    </main>
  );
}

export default App;
