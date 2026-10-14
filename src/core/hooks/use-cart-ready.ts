"use client";
import { useSyncExternalStore } from "react";
const subscribe = () => () => { };
export function useCartReady() { return useSyncExternalStore(subscribe, () => true, () => false); }
