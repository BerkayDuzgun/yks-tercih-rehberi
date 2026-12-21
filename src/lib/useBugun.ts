"use client";
import { useSyncExternalStore } from "react";
import { tarih } from "./bicim";

const abonesiz = () => () => {};
/**
 * Bugünün tarihi ("22 Aralık 2026"). Statik HTML derleme günüyle yazılır; okuyanın günü farklıysa
 * hydration uyuşmazlığı (React #418) olur. Bu yüzden sunucuda ve ilk çizimde boş, sonra gerçek gün.
 */
export const useBugun = () => useSyncExternalStore(abonesiz, () => tarih(), () => "");
