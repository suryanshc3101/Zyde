import React, { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";

export default function AddressAutocomplete({ value, onChange, placeholder, className }) {
  const inputRef = useRef(null);
  const autocompleteRef = useRef(null);
  const [localValue, setLocalValue] = useState(value || "");

  useEffect(() => {
    setLocalValue(value || "");
  }, [value]);

  useEffect(() => {
    let isMounted = true;

    const initAutocomplete = () => {
      if (!window.google || !window.google.maps || !window.google.maps.places) {
        setTimeout(initAutocomplete, 500);
        return;
      }

      if (!inputRef.current || !isMounted) return;

      try {
        autocompleteRef.current = new window.google.maps.places.Autocomplete(inputRef.current, {
          componentRestrictions: { country: 'ca' },
          fields: ['formatted_address', 'name'],
        });

        autocompleteRef.current.addListener('place_changed', () => {
          const place = autocompleteRef.current.getPlace();
          if (place && (place.formatted_address || place.name)) {
            const address = place.formatted_address || place.name;
            setLocalValue(address);
            onChange(address);
          }
        });
      } catch (error) {
        console.error("Autocomplete error:", error);
      }
    };

    initAutocomplete();

    return () => {
      isMounted = false;
    };
  }, [onChange]);

  const handleChange = (e) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    onChange(newValue);
  };

  return (
    <Input
      ref={inputRef}
      value={localValue}
      onChange={handleChange}
      placeholder={placeholder}
      className={className}
      autoComplete="off"
    />
  );
}