import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Flame, Heart, Music, Coffee, Zap, Users, Filter, Navigation, AlertCircle, Loader } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, writeBatch, doc, onSnapshot, addDoc } from 'firebase/firestore';

const XOXOApp = () => {
  const initialHotspots = [
    {
      id: 1,
      name: 'Bar da Esquina',
      vibe: 'fire',
      emoji: '🔥',
      intensity: 95,
      people: 87,
      tags: ['#POCANDO', '#FIRE', '#DRINKS'],
      lat: -23.5505,
      lng: -46.6333,
      harmony: 92,
      friends: ['Ana', 'Pedro'],
      description: 'Galera animada, DJ tocando funk e eletrônico',
      addedBy: 'Sistema',
      timestamp: Date.now()
    },
    {
      id: 2,
      name: 'Café Cultural',
      vibe: 'chill',
      emoji: '☕',
      intensity: 45,
      people: 23,
      tags: ['#CHILL', '#POETRY', '#ACOUSTIC'],
      lat: -23.5489,
      lng: -46.6388,
      harmony: 88,
      friends: [],
      description: 'Sarau rolando, vibe acolhedora e intimista',
      addedBy: 'Sistema',
      timestamp: Date.now()
    },
    {
      id: 3,
      name: 'Warehouse 23',
      vibe: 'music',
      emoji: '🎵',
      intensity: 88,
      people: 156,
      tags: ['#UNDERGROUND', '#TECHNO', '#RAVE'],
      lat: -23.5440,
      lng: -46.6390,
      harmony: 96,
      friends: ['Carlos', 'Júlia', 'Marcos'],
      description: 'Techno até o amanhecer, vibe underground autêntica',
      addedBy: 'Sistema',
      timestamp: Date.now()
    },
    {
      id: 4,
      name: 'Parque Ibirapuera',
      vibe: 'social',
      emoji: '💚',
      intensity: 60,
      people: 45,
      tags: ['#SOCIAL', '#OUTDOOR', '#CHILL'],
      lat: -23.5875,
      lng: -46.6575,
      harmony: 75,
      friends: ['Beatriz'],
      description: 'Piquenique e violão, perfeito pra conversas profundas',
      addedBy: 'Sistema',
      timestamp: Date.now()
    },
    {
      id: 5,
      name: 'Club Neon',
      vibe: 'fire',
      emoji: '💃',
      intensity: 92,
      people: 134,
      tags: ['#POCANDO', '#DANCE', '#LIGHTS'],
      lat: -23.5650,
      lng: -46.6530,
      harmony: 85,
      friends: ['Ana', 'Marcos'],
      description: 'Pista lotada, energia altíssima, luzes neon',
      addedBy: 'Sistema',
      timestamp: Date.now()
    },
    {
      id: 6,
      name: 'Livraria Noturna',
      vibe: 'chill',
      emoji: '📚',
      intensity: 30,
      people: 18,
      tags: ['#CHILL', '#BOOKS', '#WINE'],
      lat: -23.5558,
      lng: -46.6396,
      harmony: 90,
      friends: [],
      description: 'Vinho, livros e conversas filosóficas',
      addedBy: 'Sistema',
      timestamp: Date.now()
    }
  ];

  const [selectedVibe, setSelectedVibe] = useState('all');
  const [showFriends, setShowFriends] = useState(false);
  const [selectedHotspot, setSelectedHotspot] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [hotspotsList, setHotspotsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userName, setUserName] = useState('');
  const [showNamePrompt, setShowNamePrompt] = useState(true);
  const [newHotspot, setNewHotspot] = useState({
    name: '',
    vibe: 'fire',
    emoji: '🔥',
    intensity: 50,
    people: 0,
    description: '',
    lat: -23.5505,
    lng: -46.6333,
    harmony: 85,
    friends: [],
    tags: []
  });
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const firebaseInitialized = useRef(false);
  const dbRef = useRef(null);

  const vibes = [
    { id: 'all', name: 'Todas', icon: Zap, color: 'bg-purple-500' },
    { id: 'fire', name: '#POCANDO', icon: Flame, color: 'bg-red-500' },
    { id: 'chill', name: '#CHILL', icon: Coffee, color: 'bg-blue-400' },
    { id: 'music', name: '#UNDERGROUND', icon: Music, color: 'bg-indigo-600' },
    { id: 'social', name: '#SOCIAL', icon: Heart, color: 'bg-pink-500' },
  ];

  const filteredHotspots = selectedVibe === 'all' 
    ? hotspotsList 
    : hotspotsList.filter(h => h.vibe === selectedVibe);

  const getVibeColor = (vibe) => {
    const colors = {
      fire: '#ef4444',
      chill: '#60a5fa',
      music: '#8b5cf6',
      social: '#ec4899'
    };
    return colors[vibe] || '#a855f7';
  };

  const getVibeGradient = (vibe) => {
    const colors = {
      fire: 'from-red-500 to-orange-500',
      chill: 'from-blue-400 to-cyan-400',
      music: 'from-indigo-600 to-purple-600',
      social: 'from-pink-500 to-rose-500'
    };
    return colors[vibe] || 'from-purple-500 to-pink-500';
  };

  const vibeEmojis = {
    fire: '🔥',
    chill: '☕',
    music: '🎵',
    social: '💚'
  };

  // Inicializar Firebase e carregar dados
  useEffect(() => {
    const initFirebase = async () => {
      if (firebaseInitialized.current) return;
      
      try {
        // Configuração do Firebase via variáveis de ambiente do Vite
        const firebaseConfig = {
          apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
          authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
          projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
          storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
          messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
          appId: import.meta.env.VITE_FIREBASE_APP_ID,
          measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
        };

        const app = initializeApp(firebaseConfig);
        const db = getFirestore(app);
        dbRef.current = { db };
        firebaseInitialized.current = true;

        // Tentar carregar hotspots do Firebase
        try {
          const hotspotsCollection = collection(db, 'hotspots');
          const snapshot = await getDocs(hotspotsCollection);
          
          if (!snapshot.empty) {
            const firebaseHotspots = snapshot.docs.map(doc => ({
              firestoreId: doc.id,
              ...doc.data()
            }));
            setHotspotsList(firebaseHotspots);
          } else {
            // Se não houver dados, usar dados iniciais e salvar no Firebase
            const batch = writeBatch(db);
            initialHotspots.forEach(hotspot => {
              const docRef = doc(hotspotsCollection);
              batch.set(docRef, hotspot);
            });
            await batch.commit();
            setHotspotsList(initialHotspots);
          }
        } catch (firestoreError) {
          console.log('Usando dados locais (Firebase indisponível)');
          setHotspotsList(initialHotspots);
        }

        // Listener em tempo real
        const hotspotsCollection = collection(db, 'hotspots');
        onSnapshot(hotspotsCollection, (snapshot) => {
          const updated = snapshot.docs.map(doc => ({
            firestoreId: doc.id,
            ...doc.data()
          }));
          setHotspotsList(updated);
        });

      } catch (error) {
        console.log('Firebase não disponível, usando dados locais');
        setHotspotsList(initialHotspots);
      } finally {
        setLoading(false);
      }
    };

    initFirebase();
  }, []);

  const handleAddHotspot = async (e) => {
    e.preventDefault();
    
    if (!userName.trim()) {
      alert('Por favor, digite seu nome primeiro!');
      setShowNamePrompt(true);
      return;
    }

    setSaving(true);
    
    const hotspot = {
      ...newHotspot,
      id: Date.now(),
      tags: newHotspot.tags.length > 0 ? newHotspot.tags : [`#${newHotspot.vibe.toUpperCase()}`],
      friends: [],
      addedBy: userName,
      timestamp: Date.now()
    };

    try {
      if (dbRef.current) {
        const { db } = dbRef.current;
        const hotspotsCollection = collection(db, 'hotspots');
        await addDoc(hotspotsCollection, hotspot);
      } else {
        // Fallback local se Firebase não estiver disponível
        setHotspotsList([...hotspotsList, hotspot]);
      }

      // Reset form
      setNewHotspot({
        name: '',
        vibe: 'fire',
        emoji: '🔥',
        intensity: 50,
        people: 0,
        description: '',
        lat: -23.5505,
        lng: -46.6333,
        harmony: 85,
        friends: [],
        tags: []
      });
      
      setShowAddForm(false);
      
      // Centralizar mapa no novo hotspot
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setView([hotspot.lat, hotspot.lng], 15);
      }
    } catch (error) {
      console.error('Erro ao adicionar hotspot:', error);
      alert('Erro ao adicionar hotspot. Tente novamente!');
    } finally {
      setSaving(false);
    }
  };

  const handleVibeChange = (vibe) => {
    setNewHotspot({
      ...newHotspot,
      vibe,
      emoji: vibeEmojis[vibe]
    });
  };

  // Inicializar o mapa Leaflet
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js';
    script.async = true;
    
    script.onload = () => {
      if (mapRef.current && window.L && !mapInstanceRef.current) {
        const map = window.L.map(mapRef.current, {
          zoomControl: true,
          attributionControl: true
        }).setView([-23.5505, -46.6333], 13);

        window.L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
          subdomains: 'abcd',
          maxZoom: 20
        }).addTo(map);

        mapInstanceRef.current = map;
        
        addCustomMarkers(map);
      }
    };

    document.body.appendChild(script);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Atualizar marcadores quando filtro mudar
  useEffect(() => {
    if (mapInstanceRef.current && !loading) {
      markersRef.current.forEach(marker => {
        mapInstanceRef.current.removeLayer(marker);
      });
      markersRef.current = [];

      addCustomMarkers(mapInstanceRef.current);
    }
  }, [selectedVibe, showFriends, filteredHotspots, loading]);

  const addCustomMarkers = (map) => {
    if (!window.L) return;

    filteredHotspots.forEach(hotspot => {
      const iconHtml = `
        <div style="position: relative; width: 60px; height: 60px;">
          <div style="
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 80px;
            height: 80px;
            background: radial-gradient(circle, ${getVibeColor(hotspot.vibe)}40 0%, transparent 70%);
            border-radius: 50%;
            animation: pulse-glow 2s ease-in-out infinite;
          "></div>
          
          <div style="
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 50px;
            height: 50px;
            background: linear-gradient(135deg, ${getVibeColor(hotspot.vibe)} 0%, ${getVibeColor(hotspot.vibe)}dd 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 28px;
            border: 3px solid rgba(255, 255, 255, 0.3);
            box-shadow: 0 8px 32px ${getVibeColor(hotspot.vibe)}80;
            cursor: pointer;
            transition: transform 0.2s;
          " onmouseover="this.style.transform='translate(-50%, -50%) scale(1.15)'" onmouseout="this.style.transform='translate(-50%, -50%) scale(1)'">
            ${hotspot.emoji}
          </div>
          
          <div style="
            position: absolute;
            bottom: -8px;
            left: 50%;
            transform: translateX(-50%);
            width: 45px;
            background: rgba(0, 0, 0, 0.8);
            border-radius: 10px;
            padding: 2px;
            border: 1px solid rgba(255, 255, 255, 0.2);
          ">
            <div style="
              height: 4px;
              background: ${getVibeColor(hotspot.vibe)};
              border-radius: 8px;
              width: ${hotspot.intensity}%;
              box-shadow: 0 0 8px ${getVibeColor(hotspot.vibe)};
            "></div>
          </div>
          
          ${showFriends && hotspot.friends.length > 0 ? `
          <div style="
            position: absolute;
            top: -5px;
            right: -5px;
            width: 22px;
            height: 22px;
            background: #ec4899;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            font-weight: bold;
            color: white;
            border: 2px solid white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            animation: bounce 1s ease-in-out infinite;
          ">${hotspot.friends.length}</div>
          ` : ''}
        </div>
      `;

      const customIcon = window.L.divIcon({
        html: iconHtml,
        className: 'custom-marker',
        iconSize: [60, 60],
        iconAnchor: [30, 30],
        popupAnchor: [0, -30]
      });

      const marker = window.L.marker([hotspot.lat, hotspot.lng], {
        icon: customIcon
      }).addTo(map);

      marker.on('click', () => {
        setSelectedHotspot(hotspot);
      });

      const popupContent = `
        <div style="
          background: linear-gradient(135deg, #1e1b4b 0%, #581c87 100%);
          color: white;
          padding: 16px;
          border-radius: 12px;
          min-width: 200px;
          border: 1px solid rgba(255, 255, 255, 0.1);
        ">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <span style="font-size: 24px;">${hotspot.emoji}</span>
            <strong style="font-size: 16px;">${hotspot.name}</strong>
          </div>
          <p style="font-size: 12px; color: #c4b5fd; margin: 4px 0;">${hotspot.description}</p>
          <div style="font-size: 10px; color: #a78bfa; margin-top: 8px;">
            Adicionado por: ${hotspot.addedBy || 'Anônimo'}
          </div>
          <div style="display: flex; gap: 8px; margin-top: 8px;">
            <div style="background: rgba(255,255,255,0.1); padding: 4px 8px; border-radius: 6px; font-size: 11px;">
              🔥 ${hotspot.intensity}%
            </div>
            <div style="background: rgba(255,255,255,0.1); padding: 4px 8px; border-radius: 6px; font-size: 11px;">
              👥 ${hotspot.people}
            </div>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent, {
        className: 'custom-popup',
        closeButton: true,
        maxWidth: 300
      });

      markersRef.current.push(marker);
    });

    const userIconHtml = `
      <div style="position: relative; width: 40px; height: 40px;">
        <div style="
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 50px;
          height: 50px;
          background: rgba(59, 130, 246, 0.3);
          border-radius: 50%;
          animation: pulse-ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        "></div>
        <div style="
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 24px;
          height: 24px;
          background: #3b82f6;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.5);
        "></div>
      </div>
    `;

    const userIcon = window.L.divIcon({
      html: userIconHtml,
      className: 'user-marker',
      iconSize: [40, 40],
      iconAnchor: [20, 20]
    });

    const userMarker = window.L.marker([-23.5505, -46.6333], {
      icon: userIcon,
      zIndexOffset: 1000
    }).addTo(map);

    userMarker.bindPopup(`
      <div style="
        background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
        color: white;
        padding: 12px;
        border-radius: 8px;
        text-align: center;
      ">
        <strong>📍 Você está aqui</strong>
        ${userName ? `<div style="font-size: 10px; margin-top: 4px;">${userName}</div>` : ''}
      </div>
    `);

    markersRef.current.push(userMarker);
  };

  return (
    <div className="min-h-screen min-w-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      <style>{`
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.6; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
        }
        @keyframes pulse-ping {
          75%, 100% { transform: translate(-50%, -50%) scale(2); opacity: 0; }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        .custom-marker {
          background: none !important;
          border: none !important;
        }
        .leaflet-popup-content-wrapper {
          background: transparent !important;
          box-shadow: none !important;
          padding: 0 !important;
        }
        .leaflet-popup-tip {
          background: #1e1b4b !important;
        }
        .custom-popup .leaflet-popup-close-button {
          color: white !important;
          font-size: 20px !important;
          padding: 4px 8px !important;
        }
      `}</style>

      {/* Name Prompt Modal */}
        {showNamePrompt && (
         <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-10000 flex items-center justify-center p-4">
           <div className="bg-linear-to-br from-slate-900 to-purple-900 rounded-3xl border border-purple-500/30 p-8 max-w-md w-full shadow-2xl">
            <div className="text-center mb-6">
              <div className="text-5xl mb-4">👋</div>
              <h2 className="text-2xl font-bold mb-2">Bem-vindo ao XOXO!</h2>
              <p className="text-purple-300 text-sm">
                Digite seu nome para começar a adicionar hotspots que todos verão em tempo real!
              </p>
            </div>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && userName.trim().length >= 2) {
                  setShowNamePrompt(false);
                }
              }}
              placeholder="Seu nome ou apelido"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 mb-4"
              autoFocus
            />
            <button
              onClick={() => {
                if (userName.trim().length >= 2) {
                  setShowNamePrompt(false);
                }
              }}
              disabled={userName.trim().length < 2}
              className="w-full py-3 bg-linear-to-r from-purple-500 to-pink-500 rounded-xl font-bold shadow-lg shadow-purple-500/50 hover:shadow-xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Entrar no Radar 🎯
            </button>
            <p className="text-xs text-purple-400 text-center mt-2">
              Mínimo 2 caracteres
            </p>
          </div>
        </div>
      )}

      {/* Loading Screen */}
        {loading && (
         <div className="fixed inset-0 bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 z-9999 flex items-center justify-center">
          <div className="text-center">
            <Loader className="w-16 h-16 text-purple-500 animate-spin mx-auto mb-4" />
            <div className="text-xl font-bold">Carregando hotspots...</div>
            <div className="text-sm text-purple-400 mt-2">Conectando em tempo real</div>
          </div>
        </div>
      )}

      {/* Header */}
       <div className="bg-black/40 backdrop-blur-lg border-b border-white/10 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="text-3xl font-black bg-linear-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
              XOXO
            </div>
            <div className="hidden sm:block text-xs text-purple-300">
              radar de vibes • {userName || 'visitante'}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFriends(!showFriends)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                showFriends 
                   ? 'bg-linear-to-r from-pink-500 to-purple-500 shadow-lg shadow-pink-500/50' 
                  : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              <Users size={18} />
              <span className="hidden sm:inline">Amigos</span>
            </button>

            <button
              onClick={() => {
                if (!userName) {
                  setShowNamePrompt(true);
                } else {
                  setShowAddForm(!showAddForm);
                  setSelectedHotspot(null);
                }
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                showAddForm 
                   ? 'bg-linear-to-r from-green-500 to-emerald-500 shadow-lg shadow-green-500/50' 
                  : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              <MapPin size={18} />
              <span className="hidden sm:inline">Adicionar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Vibe Filters */}
       <div className="p-4 bg-black/20 backdrop-blur-sm border-b border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 mb-2">
            <Filter size={16} className="text-purple-400" />
            <span className="text-sm text-purple-300">Filtrar por vibe</span>
          </div>
          <div className="flex gap-3 pl-0.5 overflow-x-auto pb-2">
            {vibes.map(vibe => {
              const Icon = vibe.icon;
              return (
                <button
                  key={vibe.id}
                  onClick={() => setSelectedVibe(vibe.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                    selectedVibe === vibe.id
                      ? `${vibe.color} shadow-lg scale-105`
                      : 'bg-white/10 hover:bg-white/20'
                  }`}
                >
                  <Icon size={16} />
                  <span className="text-sm font-medium">{vibe.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row max-w-7xl mx-auto p-4 gap-4">
        {/* Map Area */}
        <div className="flex-1">
           <div className="bg-linear-to-br from-purple-900/50 to-slate-900/50 rounded-3xl border border-white/10 p-6 backdrop-blur-sm">
            <div 
              ref={mapRef}
              className="w-full rounded-2xl overflow-hidden shadow-2xl"
              style={{ 
                height: '500px',
                maxHeight: '70vh',
              }}
            />
            <div className="text-center text-xs text-purple-400 mt-2 flex items-center justify-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              📍 São Paulo • Tempo Real • {hotspotsList.length} hotspots
            </div>
          </div>

          {/* Add Hotspot Form Panel (agora abaixo do mapa em todas as telas) */}
          {showAddForm && (
            <div className="mt-4 mb-18 sm:mb-4 bg-linear-to-br from-slate-900/80 to-emerald-900/50 rounded-3xl border border-emerald-500/30 p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold flex items-center gap-2">
                  <MapPin className="text-emerald-400" size={28} />
                  Novo Hotspot
                </h3>
                <button 
                  onClick={() => setShowAddForm(false)}
                  className="text-white/50 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="bg-emerald-500/10 rounded-xl p-4 border border-emerald-500/20 mb-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="text-emerald-400 shrink-0 mt-0.5" size={20} />
                  <div className="text-sm text-emerald-300">
                    <strong>Tempo Real Ativo!</strong>
                    <p className="text-xs text-emerald-400 mt-1">
                      Seu hotspot será visível para todos instantaneamente
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleAddHotspot} className="space-y-4">
                {/* Nome */}
                <div>
                  <label className="block text-sm text-purple-300 mb-2">Nome do Local</label>
                  <input
                    type="text"
                    required
                    value={newHotspot.name}
                    onChange={(e) => setNewHotspot({...newHotspot, name: e.target.value})}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
                    placeholder="Ex: Bar do João"
                  />
                </div>

                {/* Descrição */}
                <div>
                  <label className="block text-sm text-purple-300 mb-2">Descrição</label>
                  <textarea
                    required
                    value={newHotspot.description}
                    onChange={(e) => setNewHotspot({...newHotspot, description: e.target.value})}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 resize-none"
                    rows="3"
                    placeholder="Descreva a vibe do lugar..."
                  />
                </div>

                {/* Vibe Selection */}
                <div>
                  <label className="block text-sm text-purple-300 mb-2">Tipo de Vibe</label>
                  <div className="grid grid-cols-2 gap-2">
                    {vibes.filter(v => v.id !== 'all').map(vibe => {
                      const Icon = vibe.icon;
                      return (
                        <button
                          key={vibe.id}
                          type="button"
                          onClick={() => handleVibeChange(vibe.id)}
                          className={`flex items-center gap-2 px-4 py-3 rounded-xl transition-all ${
                            newHotspot.vibe === vibe.id
                              ? `${vibe.color} shadow-lg scale-105`
                              : 'bg-white/5 hover:bg-white/10 border border-white/10'
                          }`}
                        >
                          <Icon size={18} />
                          <span className="text-sm font-medium">{vibe.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Coordenadas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm text-purple-300 mb-2">Latitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      required
                      value={newHotspot.lat}
                      onChange={(e) => setNewHotspot({...newHotspot, lat: parseFloat(e.target.value)})}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
                      placeholder="-23.5505"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-purple-300 mb-2">Longitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      required
                      value={newHotspot.lng}
                      onChange={(e) => setNewHotspot({...newHotspot, lng: parseFloat(e.target.value)})}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
                      placeholder="-46.6333"
                    />
                  </div>
                </div>

                {/* Intensidade e Pessoas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm text-purple-300 mb-2">
                      Intensidade: {newHotspot.intensity}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={newHotspot.intensity}
                      onChange={(e) => setNewHotspot({...newHotspot, intensity: parseInt(e.target.value)})}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-purple-300 mb-2">Pessoas</label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={newHotspot.people}
                      onChange={(e) => setNewHotspot({...newHotspot, people: parseInt(e.target.value)})}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
                      placeholder="0"
                    />
                  </div>
                </div>

                {/* Preview */}
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <div className="text-xs text-purple-300 mb-2">Preview do Pin</div>
                  <div className="flex items-center gap-3">
                    <div 
                      className={`w-14 h-14 rounded-full bg-linear-to-br ${getVibeGradient(newHotspot.vibe)} flex items-center justify-center text-2xl border-2 border-white/30 shadow-lg`}
                    >
                      {newHotspot.emoji}
                    </div>
                    <div>
                      <div className="font-bold text-white">{newHotspot.name || 'Nome do Local'}</div>
                      <div className="text-xs text-purple-300">{newHotspot.description || 'Descrição...'}</div>
                      <div className="text-xs text-purple-400 mt-1">Por: {userName}</div>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <button 
                  type="submit"
                  disabled={saving}
                  className="w-full py-4 bg-linear-to-r from-emerald-500 to-green-500 rounded-xl font-bold text-lg shadow-lg shadow-emerald-500/50 hover:shadow-xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <Loader className="animate-spin" size={20} />
                      Salvando...
                    </>
                  ) : (
                    <>
                      Adicionar Hotspot 🎯
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Info Panel */}
        <div className="lg:w-96 space-y-4 pb-20 lg:pb-4">
          {/* Existing Info Panel */}
           <div className="bg-linear-to-br from-slate-900/80 to-purple-900/50 rounded-3xl border border-white/10 p-4 sm:p-6 backdrop-blur-sm lg:sticky lg:top-4">
            {selectedHotspot ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-2xl font-bold flex items-center gap-2">
                      <span className="text-3xl">{selectedHotspot.emoji}</span>
                      {selectedHotspot.name}
                    </h3>
                    <p className="text-sm text-purple-300 mt-1">{selectedHotspot.description}</p>
                    <p className="text-xs text-purple-400 mt-2">
                      Adicionado por: <span className="font-semibold">{selectedHotspot.addedBy || 'Anônimo'}</span>
                    </p>
                  </div>
                  <button 
                    onClick={() => setSelectedHotspot(null)}
                    className="text-white/50 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                {/* Harmony Score */}
                <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-purple-300">Harmonia com você</span>
                    <span className="text-2xl font-bold bg-linear-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
                      {selectedHotspot.harmony}%
                    </span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-linear-to-r from-pink-500 to-purple-500 transition-all duration-500"
                      style={{ width: `${selectedHotspot.harmony}%` }}
                    />
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                    <div className="flex items-center gap-2 text-orange-400 mb-1">
                      <Flame size={16} />
                      <span className="text-xs">Intensidade</span>
                    </div>
                    <div className="text-2xl font-bold">{selectedHotspot.intensity}%</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                    <div className="flex items-center gap-2 text-blue-400 mb-1">
                      <Users size={16} />
                      <span className="text-xs">Pessoas</span>
                    </div>
                    <div className="text-2xl font-bold">{selectedHotspot.people}</div>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {selectedHotspot.tags.map((tag, i) => (
                    <span key={i} className="px-3 py-1 bg-white/10 rounded-full text-xs font-medium border border-white/20">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Friends */}
                {selectedHotspot.friends.length > 0 && (
                  <div className="bg-pink-500/10 rounded-xl p-4 border border-pink-500/20">
                    <div className="flex items-center gap-2 text-pink-400 mb-2">
                      <Heart size={16} />
                      <span className="text-sm font-medium">Amigos aqui</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedHotspot.friends.map((friend, i) => (
                        <span key={i} className="px-3 py-1 bg-pink-500/20 rounded-full text-xs">
                          {friend}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Button */}
                <button className="w-full py-4 bg-linear-to-r from-pink-500 to-purple-500 rounded-xl font-bold text-lg shadow-lg shadow-pink-500/50 hover:shadow-xl hover:scale-105 transition-all">
                  Vou nessa! 🎉
                </button>
              </div>
            ) : (
              <div className="text-center py-12">
                <MapPin size={48} className="mx-auto text-purple-400 mb-4 opacity-50" />
                <p className="text-purple-300">Clique em um hotspot no mapa para ver os detalhes</p>
                <p className="text-sm text-purple-400 mt-2">
                  {filteredHotspots.length} lugares com a vibe perfeita pra você
                </p>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Bottom Stats Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-black/60 backdrop-blur-lg border-t border-white/10 p-2 sm:p-3">
        <div className="max-w-7xl mx-auto grid grid-cols-4 gap-2 text-center">
          <div>
            <div className="text-lg sm:text-2xl font-bold bg-linear-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
              {filteredHotspots.length}
            </div>
            <div className="text-[10px] sm:text-xs text-purple-300">Hotspots</div>
          </div>
          <div>
            <div className="text-lg sm:text-2xl font-bold bg-linear-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">
              {filteredHotspots.reduce((sum, h) => sum + h.people, 0)}
            </div>
            <div className="text-[10px] sm:text-xs text-purple-300">Pessoas</div>
          </div>
          <div>
            <div className="text-lg sm:text-2xl font-bold bg-linear-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              {Math.round(filteredHotspots.reduce((sum, h) => sum + h.harmony, 0) / filteredHotspots.length)}%
            </div>
            <div className="text-[10px] sm:text-xs text-purple-300 hidden sm:block">Harmonia</div>
            <div className="text-[10px] sm:text-xs text-purple-300 sm:hidden">Score</div>
          </div>
          <div>
            <div className="text-lg sm:text-2xl font-bold bg-linear-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent flex items-center justify-center gap-1">
              <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="hidden sm:inline">LIVE</span>
              <span className="sm:hidden">●</span>
            </div>
            <div className="text-[10px] sm:text-xs text-purple-300">
              <span className="hidden sm:inline">Tempo Real</span>
              <span className="sm:hidden">Live</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default XOXOApp;