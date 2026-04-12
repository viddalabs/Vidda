
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Huella, HuellaCategory } from '../types';

interface HuellasContextType {
    huellas: Huella[];
    generarHuella: (category: HuellaCategory, title: string, description: string, targetScreen: string) => void;
    completarHuella: (id: string) => void;
    eliminarHuella: (id: string) => void;
    completarHuellaPorDestino: (targetScreen: string) => void;
    getPendingHuellas: () => Huella[];
    getCategoryProgress: (category: HuellaCategory) => number;
    progressUpdate: number;
}

const HuellasContext = createContext<HuellasContextType | undefined>(undefined);

import { syncService } from '../services/syncService';
import { useAuth } from './AuthContext';

export const HuellasProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [huellas, setHuellas] = useState<Huella[]>([]);
    const [progressUpdate, setProgressUpdate] = useState(0);

    useEffect(() => {
        // 1. Carga rápida local
        const stored = localStorage.getItem('vidda_huellas');
        if (stored) {
            setHuellas(JSON.parse(stored));
        } else {
            // Seed Data Inicial (solo si no hay nada)
            const seeds: Huella[] = [
                {
                    id: 'step-camino-1',
                    category: 'Camino',
                    title: 'Declaración de Sintonía',
                    description: 'Escucha un podcast de Vidda y anota una revelación en tu corazón.',
                    targetScreen: '/audio',
                    timestamp: Date.now(),
                    completed: false
                },
                {
                    id: 'step-verdad-1',
                    category: 'Verdad',
                    title: 'Identificar una Mentira',
                    description: 'Busca una creencia limitante y sométela a la Verdad en el Taller.',
                    targetScreen: '/taller-creencias',
                    timestamp: Date.now() - 1000 * 60 * 60,
                    completed: false
                },
                {
                    id: 'step-vida-1',
                    category: 'Vida',
                    title: 'Tu Sendero',
                    description: 'Explora tu camino personal en el Universo de Vidda.',
                    targetScreen: '/tu-sendero',
                    timestamp: Date.now() - 1000 * 60 * 60 * 24,
                    completed: false
                }
            ];
            setHuellas(seeds);
            localStorage.setItem('vidda_huellas', JSON.stringify(seeds));
        }

        // 2. Sincronización con la nube
        if (user?.uid) {
            syncService.getHuellas(user.uid).then(cloudHuellas => {
                if (cloudHuellas) {
                    setHuellas(cloudHuellas);
                    localStorage.setItem('vidda_huellas', JSON.stringify(cloudHuellas));
                }
            });
        }
    }, [user?.uid]);

    const generarHuella = (category: HuellaCategory, title: string, description: string, targetScreen: string) => {
        const newHuella: Huella = {
            id: Date.now().toString(),
            category,
            title,
            description,
            targetScreen,
            timestamp: Date.now(),
            completed: false
        };
        const updated = [newHuella, ...huellas];
        setHuellas(updated);
        localStorage.setItem('vidda_huellas', JSON.stringify(updated));
        if (user?.uid) syncService.saveHuellas(user.uid, updated);
    };

    const completarHuella = (id: string) => {
        const updated = huellas.map(h =>
            h.id === id ? { ...h, completed: true } : h
        );
        setHuellas(updated);
        localStorage.setItem('vidda_huellas', JSON.stringify(updated));
        setProgressUpdate(prev => prev + 1);
        if (user?.uid) syncService.saveHuellas(user.uid, updated);
    };

    const eliminarHuella = (id: string) => {
        const updated = huellas.filter(h => h.id !== id);
        setHuellas(updated);
        localStorage.setItem('vidda_huellas', JSON.stringify(updated));
        setProgressUpdate(prev => prev + 1);
        if (user?.uid) syncService.saveHuellas(user.uid, updated);
    };

    const completarHuellaPorDestino = (targetScreen: string) => {
        const pending = huellas.find(h => h.targetScreen === targetScreen && !h.completed);
        if (pending) {
            completarHuella(pending.id);
        }
    };

    const getPendingHuellas = () => {
        return huellas.filter(h => !h.completed);
    };

    const getCategoryProgress = (category: HuellaCategory) => {
        const catHuellas = huellas.filter(h => h.category === category);
        if (catHuellas.length === 0) return category === 'Camino' ? 15 : category === 'Verdad' ? 10 : 5; // Base visual
        const completed = catHuellas.filter(h => h.completed).length;
        // Escalado: cada huella completada añade un % significativo para que se vea movimiento
        return Math.min(100, (completed / catHuellas.length) * 100 + 10);
    };

    return (
        <HuellasContext.Provider value={{
            huellas,
            generarHuella,
            completarHuella,
            eliminarHuella,
            completarHuellaPorDestino,
            getPendingHuellas,
            getCategoryProgress,
            progressUpdate
        }}>
            {children}
        </HuellasContext.Provider>
    );
};

export const useHuellas = () => {
    const context = useContext(HuellasContext);
    if (!context) throw new Error("useHuellas debe usarse dentro de un HuellasProvider");
    return context;
};
