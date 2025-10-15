import { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, TextInput, TouchableHighlight, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { Audio, Video, ResizeMode } from 'expo-av';

// Importar recursos existentes
import img1 from "./assets/morat.jpeg";
import img2 from "./assets/only.jpeg";
import img3 from "./assets/siddhartha.jpeg";
import img4 from "./assets/StillWithYou.jpeg";
import img5 from "./assets/TheReason.jpeg";

import musica1 from "./assets/music/morat.mp3";
import musica2 from "./assets/music/only.mp3";
import musica3 from "./assets/music/siddartha.mp3";
import musica4 from "./assets/music/still_with_you.mp3";
import musica5 from "./assets/music/the_reason.mp3";

import vid1 from "./assets/video/morat.mp4";
import vid2 from "./assets/video/only.mp4";
import vid3 from "./assets/video/siddartha.mp4";
import vid4 from "./assets/video/still_with_you.mp4";
import vid5 from "./assets/video/the_reason.mp4";

const App = () => {
  const [canciones, setCanciones] = useState([
    {titulo: "Morat - Otras se pierden", artista:"Morat", img:img1, fondo:"#f0ebddff", audio:musica1, video:vid1},
    {titulo: "Only - Lee Hi", artista:"Lee Hi", img:img2, fondo:"#bacbf0ff", audio:musica2, video:vid2},
    {titulo: "Siddhartha - 00:00", artista:"Siddhartha", img:img3, fondo:"#5c3838ff", audio:musica3, video:vid3},
    {titulo: "Jungkook - Still With You", artista:"Jungkook", img:img4, fondo:"#887ef5ff", audio:musica4, video:vid4},
    {titulo: "Hoobastank - The Reason", artista:"Hoobastank", img:img5, fondo:"#cbd3eaff", audio:musica5, video:vid5}
  ]);

  const [estado, setEstado] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [posicion, setPosicion] = useState(0);
  const [duracion, setDuracion] = useState(0);
  const [mostrarVideo, setMostrarVideo] = useState(true);
  const [modoBucle, setModoBucle] = useState(false);
  const [modoAleatorio, setModoAleatorio] = useState(false);

  // --- Estados para el formulario con URLs ---
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [nuevoTitulo, setNuevoTitulo] = useState("");
  const [nuevoArtista, setNuevoArtista] = useState("");
  const [urlAudio, setUrlAudio] = useState("");
  const [urlImagen, setUrlImagen] = useState("");
  // -------------------------------------------------------------------------------

  const soundRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    cargarAudioYVideo();
    
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, [estado]);

  const cargarAudioYVideo = async () => {
    try {
      // Detener recursos anteriores
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }
      if (videoRef.current) {
        await videoRef.current.stopAsync();
      }

      // Cargar nuevo audio
      const { sound } = await Audio.Sound.createAsync(
        canciones[estado].audio,
        { 
          shouldPlay: true, 
          isLooping: modoBucle
        }
      );

      soundRef.current = sound;
      
      setPausado(false);
      setPosicion(0);
      setMostrarVideo(true);

      // Configurar el event listener para el audio
      sound.setOnPlaybackStatusUpdate(manejarEstadoReproduccion);

      // Obtener duración
      const status = await sound.getStatusAsync();
      if (status.isLoaded) {
        setDuracion(status.durationMillis);
      }

    } catch (error) {
      console.log('Error al cargar audio:', error);
    }
  };

  const manejarEstadoReproduccion = (status) => {
    if (!status.isLoaded) return;
    
    setPosicion(status.positionMillis);
    if (status.durationMillis) {
      setDuracion(status.durationMillis);
    }

    // Manejar cuando termina la reproducción
    if (status.didJustFinish) {
      console.log('Canción terminada - Bucle:', modoBucle, 'Aleatorio:', modoAleatorio);
      
      if (modoBucle) {
        // Repetir la misma canción
        reproducirDeNuevo();
      } else if (modoAleatorio) {
        // Cambiar a canción aleatoria
        cambiarCancionAleatoria();
      } else {
        // Reproducir siguiente canción en orden
        siguienteCancion();
      }
    }
  };

  const reproducirDeNuevo = async () => {
    try {
      console.log('Reproduciendo de nuevo (bucle)');
      if (soundRef.current) {
        await soundRef.current.setPositionAsync(0);
        await soundRef.current.playAsync();
      }
      if (videoRef.current && mostrarVideo) {
        await videoRef.current.setPositionAsync(0);
        await videoRef.current.playAsync();
      }
      setPausado(false);
    } catch (error) {
      console.log('Error al reproducir de nuevo:', error);
    }
  };

  const cambiarCancionAleatoria = () => {
    console.log('Cambiando a canción aleatoria');
    if (canciones.length <= 1) return;
    
    let nuevoIndice;
    do {
      nuevoIndice = Math.floor(Math.random() * canciones.length);
    } while (nuevoIndice === estado && canciones.length > 1);
    
    console.log('Nueva canción aleatoria:', nuevoIndice);
    setEstado(nuevoIndice);
  };

  const siguienteCancion = () => {
    console.log('Siguiente canción en orden');
    const siguienteIndice = (estado + 1) % canciones.length;
    console.log('Siguiente canción:', siguienteIndice);
    setEstado(siguienteIndice);
  };

  const cancionAnterior = () => {
    console.log('Canción anterior en orden');
    const anteriorIndice = (estado - 1 + canciones.length) % canciones.length;
    console.log('Canción anterior:', anteriorIndice);
    setEstado(anteriorIndice);
  };

  // FUNCIONES CORREGIDAS PARA LOS BOTONES
  const toggleModoBucle = () => {
    console.log('Botón REPETIR presionado');
    const nuevoModoBucle = !modoBucle;
    console.log('Modo bucle cambiando a:', nuevoModoBucle);
    
    setModoBucle(nuevoModoBucle);
    
    // Si activamos bucle, desactivamos aleatorio
    if (nuevoModoBucle) {
      setModoAleatorio(false);
    }
    
    // Aplicar el modo bucle al audio actual
    if (soundRef.current) {
      soundRef.current.setIsLoopingAsync(nuevoModoBucle)
        .then(() => console.log('Modo bucle aplicado al audio'))
        .catch(error => console.log('Error al aplicar bucle:', error));
    }
  };

  const toggleModoAleatorio = () => {
    console.log('Botón ALEATORIO presionado');
    const nuevoModoAleatorio = !modoAleatorio;
    console.log('Modo aleatorio cambiando a:', nuevoModoAleatorio);
    
    setModoAleatorio(nuevoModoAleatorio);
    
    // Si activamos aleatorio, desactivamos bucle
    if (nuevoModoAleatorio) {
      setModoBucle(false);
      // También desactivar bucle en el audio
      if (soundRef.current) {
        soundRef.current.setIsLoopingAsync(false)
          .then(() => console.log('Bucle desactivado por modo aleatorio'))
          .catch(error => console.log('Error al desactivar bucle:', error));
      }
    }
  };

  const siguiente = () => {
    console.log('Botón SIGUIENTE presionado');
    console.log('Modo aleatorio actual:', modoAleatorio);
    
    if (modoAleatorio) {
      console.log('Cambiando a canción aleatoria (modo aleatorio activo)');
      cambiarCancionAleatoria();
    } else {
      console.log('Cambiando a siguiente canción en orden (modo aleatorio inactivo)');
      siguienteCancion();
    }
  };

  const anterior = () => {
    console.log('Botón ANTERIOR presionado');
    console.log('Modo aleatorio actual:', modoAleatorio);
    
    if (modoAleatorio) {
      console.log('Cambiando a canción aleatoria (modo aleatorio activo)');
      cambiarCancionAleatoria();
    } else {
      console.log('Cambiando a canción anterior en orden (modo aleatorio inactivo)');
      cancionAnterior();
    }
  };

  const cambioPausa = async () => {
    console.log('Botón PLAY/PAUSE presionado');
    if (!soundRef.current) return;
    
    try {
      if (pausado) {
        await soundRef.current.playAsync();
        if (videoRef.current && mostrarVideo) {
          await videoRef.current.playAsync();
        }
        setPausado(false);
        console.log('Reproduciendo');
      } else {
        await soundRef.current.pauseAsync();
        if (videoRef.current) {
          await videoRef.current.pauseAsync();
        }
        setPausado(true);
        console.log('Pausado');
      }
    } catch (error) {
      console.log('Error al pausar/reanudar:', error);
    }
  };

  const cambiarPosicion = async (valor) => {
    try {
      await soundRef.current?.setPositionAsync(valor);
      if (videoRef.current && mostrarVideo) {
        await videoRef.current.setPositionAsync(valor);
      }
    } catch (error) {
      console.log('Error al cambiar posición:', error);
    }
  };

  const toggleVideoImagen = async () => {
    console.log('Cambiando entre video e imagen');
    const nuevoMostrarVideo = !mostrarVideo;
    setMostrarVideo(nuevoMostrarVideo);
    
    if (nuevoMostrarVideo && videoRef.current && !pausado) {
      try {
        const status = await soundRef.current?.getStatusAsync();
        if (status?.isLoaded) {
          await videoRef.current.setPositionAsync(status.positionMillis);
          await videoRef.current.playAsync();
        }
      } catch (error) {
        console.log('Error al sincronizar video:', error);
      }
    }
  };

  const formatearTiempo = (ms) => {
    const totalSegundos = Math.floor(ms / 1000);
    const minutos = Math.floor(totalSegundos / 60);
    const segundos = totalSegundos % 60;
    return `${minutos}:${segundos < 10 ? "0" : ""}${segundos}`;
  };

  // --- Función para agregar la canción desde URLs ---
  const agregarCancionDesdeFormulario = () => {
    if (!nuevoTitulo.trim() || !nuevoArtista.trim() || !urlAudio.trim()) {
      alert("Por favor completa al menos título, artista y URL del audio.");
      return;
    }

    // Validar formato de URLs
    if (!urlAudio.startsWith('http')) {
      alert("La URL del audio debe comenzar con http:// o https://");
      return;
    }

    if (urlImagen && !urlImagen.startsWith('http')) {
      alert("La URL de la imagen debe comenzar con http:// o https://");
      return;
    }

    const nuevaCancion = {
      titulo: nuevoTitulo,
      artista: nuevoArtista,
      img: urlImagen ? { uri: urlImagen } : img1, // Imagen por defecto si no se proporciona URL
      fondo: "#d9e3f0ff",
      audio: { uri: urlAudio },
      video: null
    };

    setCanciones([...canciones, nuevaCancion]);

    // Limpiar formulario y ocultarlo
    setNuevoTitulo("");
    setNuevoArtista("");
    setUrlAudio("");
    setUrlImagen("");
    setMostrarFormulario(false);
    
    Alert.alert('Éxito', 'Canción agregada correctamente');
  };

  const cancionActual = canciones[estado];

  return (
    <View style={[styles.container, { backgroundColor: cancionActual.fondo }]}>
      
      {/* Álbum Art / Video */}
      <TouchableOpacity 
        style={styles.mediaContainer} 
        onPress={toggleVideoImagen} 
        activeOpacity={0.9}
      >
        {cancionActual.video && mostrarVideo ? (
          <View style={styles.videoContainer}>
            <Video 
              style={styles.video}
              ref={videoRef}
              source={cancionActual.video}
              useNativeControls={false}
              resizeMode={ResizeMode.COVER}
              isLooping={modoBucle}
              shouldPlay={!pausado && mostrarVideo}
              isMuted={true}
              onLoad={async () => {
                if (!pausado) {
                  try {
                    const status = await soundRef.current?.getStatusAsync();
                    if (status?.isLoaded) {
                      await videoRef.current.setPositionAsync(status.positionMillis);
                    }
                  } catch (error) {
                    console.log('Error al sincronizar video:', error);
                  }
                }
              }}
            />
          </View>
        ) : (
          <Image source={cancionActual.img} style={styles.albumArt} />
        )}
      </TouchableOpacity>

      {/* Song Info */}
      <View style={styles.songInfo}>
        <Text style={styles.songTitle}>{cancionActual.titulo}</Text>
        <Text style={styles.artistName}>{cancionActual.artista}</Text>

        {/* Botón para mostrar formulario */}
        <TouchableHighlight
          onPress={() => setMostrarFormulario(true)}
          style={styles.botonAnadir}
        >
          <Text style={styles.textoBotonAnadir}>Añadir Canción</Text>
        </TouchableHighlight>

        {/* --- Formulario desplegable con URLs --- */}
        {mostrarFormulario && (
          <View style={styles.formulario}>
            <Text style={styles.tituloFormulario}>Agregar Nueva Canción</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Título de la canción"
              value={nuevoTitulo}
              onChangeText={setNuevoTitulo}
            />
            <TextInput
              style={styles.input}
              placeholder="Artista"
              value={nuevoArtista}
              onChangeText={setNuevoArtista}
            />

            <TextInput
              style={styles.input}
              placeholder="URL del audio (http://localhost/audio/cancion.mp3)"
              value={urlAudio}
              onChangeText={setUrlAudio}
              autoCapitalize="none"
              keyboardType="url"
            />

            <TextInput
              style={styles.input}
              placeholder="URL de la imagen (http://localhost/images/portada.jpg)"
              value={urlImagen}
              onChangeText={setUrlImagen}
              autoCapitalize="none"
              keyboardType="url"
            />

            {/* Vista previa de imagen */}
            {urlImagen ? (
              <Image 
                source={{ uri: urlImagen }} 
                style={styles.vistaPreviaImagen}
                onError={() => console.log('Error cargando vista previa')}
              />
            ) : null}

            <View style={styles.botonesForm}>
              <TouchableOpacity
                onPress={agregarCancionDesdeFormulario}
                style={styles.btnConfirmar}
              >
                <Text style={styles.textoBotonForm}>Agregar Canción</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setMostrarFormulario(false);
                  setNuevoTitulo("");
                  setNuevoArtista("");
                  setUrlAudio("");
                  setUrlImagen("");
                }}
                style={styles.btnCancelar}
              >
                <Text style={styles.textoBotonForm}>Cancelar</Text>
              </TouchableOpacity>
            </View>

            {/* Información sobre URLs */}
            <Text style={styles.textoAyuda}>
              Ejemplo: http://localhost/audio/rosa_pastel.mp3
            </Text>
          </View>
        )}
        {/* --------------------------------------------------------------------- */}

      </View>

      <View style={styles.progressContainer}>
        <View style={styles.timeContainer}>
          <Text style={styles.timeText}>{formatearTiempo(posicion)}</Text>
          <Text style={styles.timeText}>{formatearTiempo(duracion)}</Text>
        </View>
        <Slider 
          style={styles.slider}
          minimumValue={0}
          maximumValue={duracion}
          value={posicion}
          minimumTrackTintColor="#0a0a0aff"
          maximumTrackTintColor="rgba(255,255,255,0.3)"
          thumbTintColor="#050505ff"
          onSlidingComplete={cambiarPosicion}
        />
      </View>

      {/* Modos Bucle y Aleatorio */}
      <View style={styles.modeControls}>
        <TouchableOpacity 
          onPress={toggleModoBucle} 
          style={[styles.modeButton, modoBucle && styles.modeButtonActive]}
          activeOpacity={0.7}
        >
          <Ionicons 
            name="repeat" 
            size={24}  
            color={modoBucle ? "#fff" : "rgba(255,255,255,0.7)"} 
          />
          <Text style={[styles.modeText, modoBucle && styles.modeTextActive]}>
            {modoBucle ? "Repitiendo" : "Repetir"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={toggleModoAleatorio}
          style={[styles.modeButton, modoAleatorio && styles.modeButtonActive]}
          activeOpacity={0.7}
        >
          <Ionicons 
            name="shuffle" 
            size={24} 
            color={modoAleatorio ? "#fff" : "rgba(255,255,255,0.7)"} 
          />
          <Text style={[styles.modeText, modoAleatorio && styles.modeTextActive]}>
            {modoAleatorio ? "Aleatorio ON" : "Aleatorio"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity 
          onPress={anterior} 
          style={styles.controlButton}
          activeOpacity={0.7}
        >
          <Ionicons name="play-skip-back" size={28} color="white" />
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={cambioPausa} 
          style={styles.playButton}
          activeOpacity={0.7}
        >
          <Ionicons name={pausado ? "play" : "pause"} size={32} color="black" />
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={siguiente} 
          style={styles.controlButton}
          activeOpacity={0.7}
        >
          <Ionicons name="play-skip-forward" size={28} color="white" />
        </TouchableOpacity>
      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    alignItems: 'center', 
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  mediaContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
  },
  videoContainer: {
    width: 280,
    height: 280,
    borderRadius: 20,
    overflow: 'hidden',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  albumArt: {
    width: 280,
    height: 280,
    borderRadius: 20,
  },
  songInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  songTitle: {
    color: '#000000ff',
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  artistName: {
    color: 'rgba(9, 9, 9, 0.8)',
    fontSize: 16,
    fontWeight: '500',
  },
  botonAnadir: {
    backgroundColor: '#000',
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
    minWidth: 150,
    alignItems: 'center'
  },
  textoBotonAnadir: {
    color: '#fff',
    fontWeight: '600'
  },
  /* Estilos para el formulario */
  formulario: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 15,
    marginTop: 15,
    width: 300,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  tituloFormulario: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 15,
    color: '#000',
  },
  input: {
    backgroundColor: '#f8f9fa',
    width: '100%',
    padding: 12,
    marginTop: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e9ecef',
    fontSize: 14,
  },
  vistaPreviaImagen: {
    width: 80,
    height: 80,
    borderRadius: 10,
    marginTop: 10,
    borderWidth: 2,
    borderColor: '#ddd',
  },
  botonesForm: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    width: '100%',
    gap: 10,
  },
  btnConfirmar: {
    backgroundColor: '#000',
    padding: 12,
    borderRadius: 10,
    flex: 1,
    alignItems: 'center',
  },
  btnCancelar: {
    backgroundColor: '#6c757d',
    padding: 12,
    borderRadius: 10,
    flex: 1,
    alignItems: 'center',
  },
  textoBotonForm: {
    color: '#fff',
    fontWeight: '600',
  },
  textoAyuda: {
    fontSize: 10,
    color: '#666',
    marginTop: 10,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  /* estilos existentes */
  progressContainer: {
    width: '100%',
    marginBottom: 20,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  timeText: {
    color: 'rgba(1, 1, 1, 1)',
    fontSize: 12,
    fontWeight: '500',
  },
  slider: {
    width: '100%',
    height: 30,
  },
  modeControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    gap: 20,
  },
  modeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.84)',
    gap: 8,
  },
  modeButtonActive: {
    backgroundColor: 'rgba(12, 12, 12, 0.3)',
  },
  modeText: {
    color: 'rgba(143, 133, 133, 0.7)',
    fontSize: 14,
    fontWeight: '600',
  },
  modeTextActive: {
    color: '#c5b8b8ff',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginHorizontal: 15,
  },
  playButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
  },
});

export default App;