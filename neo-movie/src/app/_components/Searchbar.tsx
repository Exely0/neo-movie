"use client";

import React, { useState, useRef, useEffect } from "react";
import { Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-9 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm shadow-black/5 transition-shadow placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50",
          type === "search" &&
            "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

interface SearchbarProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
  className?: string;
  value?: string; 
  onQueryChange?: (query: string) => void; 
}

const Searchbar = ({
  placeholder = "Search...",
  onSearch,
  className,
  value,
  onQueryChange,
}: SearchbarProps) => {
  const isControlled = value !== undefined && onQueryChange !== undefined;
  const [internal, setInternal] = useState("");
  const query = isControlled ? value! : internal;
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const triggerSearch = () => {
    if (onSearch) onSearch(query.trim());
  };

  const handleClear = () => {
  if (isControlled) onQueryChange!("");
  else setInternal("");
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
  if (isControlled) onQueryChange!("");
  else setInternal("");
      if (inputRef.current) {
        inputRef.current.blur();
      }
    }
  };

  return (
    <div className={cn("w-full", className)}>
      <motion.div
        className="relative"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <motion.div
          className="relative flex items-center"
          animate={{ scale: isFocused ? 1.02 : 1 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <div className="absolute left-3 z-10">
            <motion.div
              animate={{ scale: isFocused ? 1.1 : 1, rotate: isFocused ? 5 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <Search className="h-4 w-4 text-muted-foreground" />
            </motion.div>
          </div>
          <Input
            ref={inputRef}
            type="search"
            placeholder={placeholder}
            value={query}
            onChange={(e) => {
              if (isControlled) onQueryChange!(e.target.value);
              else setInternal(e.target.value);
            }}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={(e) => {
              handleKeyDown(e);
              if (e.key === "Enter") triggerSearch();
            }}
            className={cn(
              "pl-10 pr-10 h-12 text-base bg-black/90 border-gray-800 text-white placeholder:text-gray-400",
              "focus-visible:border-gray-600 focus-visible:ring-gray-600/20",
              "transition-all duration-300 ease-out",
              isFocused && "shadow-lg shadow-gray-900/50"
            )}
          />
          <AnimatePresence>
            {query && (
              <motion.button
                type="button"
                onClick={handleClear}
                className="absolute right-3 z-10 p-1 rounded-full hover:bg-gray-800 transition-colors"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <X className="h-3 w-3 text-gray-400 hover:text-white" />
              </motion.button>
            )}
          </AnimatePresence>
          <motion.div
            className="absolute inset-0 rounded-lg bg-gradient-to-r from-gray-800/20 to-gray-700/20 -z-10"
            animate={{ opacity: isFocused ? 1 : 0, scale: isFocused ? 1.05 : 1 }}
            transition={{ duration: 0.3 }}
          />
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Searchbar;
