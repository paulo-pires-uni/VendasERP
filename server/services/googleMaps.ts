import { Client } from '@googlemaps/google-maps-services-js';

const googleMapsClient = new Client({});
const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

if (!GOOGLE_MAPS_API_KEY) {
  throw new Error('GOOGLE_MAPS_API_KEY não configurado');
}

export interface Coordenadas {
  lat: number;
  lng: number;
}

export interface RotaOtimizada {
  pontos: Coordenadas[];
  ordem: number[];
  distanciaTotal: number;
  tempoTotal: number;
  custoEstimado: number;
}

export class GoogleMapsService {
  
  // Geocodificar endereço para obter coordenadas
  async geocodeEndereco(endereco: string): Promise<Coordenadas | null> {
    try {
      const response = await googleMapsClient.geocode({
        params: {
          address: endereco,
          key: GOOGLE_MAPS_API_KEY!,
        },
      });

      if (response.data.results.length > 0) {
        const location = response.data.results[0].geometry.location;
        return {
          lat: location.lat,
          lng: location.lng,
        };
      }
      return null;
    } catch (error) {
      console.error('Erro ao geocodificar endereço:', error);
      return null;
    }
  }

  // Calcular rota otimizada entre múltiplos pontos
  async calcularRotaOtimizada(
    origem: Coordenadas,
    destinos: Coordenadas[]
  ): Promise<RotaOtimizada | null> {
    if (destinos.length === 0) return null;

    try {
      const waypoints = destinos.map(dest => ({
        lat: dest.lat,
        lng: dest.lng,
      }));

      const response = await googleMapsClient.directions({
        params: {
          origin: origem,
          destination: origem, // Volta para o ponto de origem
          waypoints: waypoints,
          optimize: true, // Otimizar ordem dos waypoints
          key: GOOGLE_MAPS_API_KEY!,
        },
      });

      if (response.data.routes.length > 0) {
        const route = response.data.routes[0];
        const legs = route.legs;
        
        let distanciaTotal = 0;
        let tempoTotal = 0;

        legs.forEach(leg => {
          distanciaTotal += leg.distance?.value || 0;
          tempoTotal += leg.duration?.value || 0;
        });

        // Converter para km e minutos
        distanciaTotal = Math.round(distanciaTotal / 1000 * 100) / 100;
        tempoTotal = Math.round(tempoTotal / 60);

        // Estimar custo (R$ 0,80 por km)
        const custoEstimado = Math.round(distanciaTotal * 0.8 * 100) / 100;

        // Ordem otimizada dos waypoints
        const ordemOtimizada = route.waypoint_order || [];

        return {
          pontos: [origem, ...destinos, origem],
          ordem: ordemOtimizada,
          distanciaTotal,
          tempoTotal,
          custoEstimado,
        };
      }
      return null;
    } catch (error) {
      console.error('Erro ao calcular rota otimizada:', error);
      return null;
    }
  }

  // Calcular matriz de distâncias entre múltiplos pontos
  async calcularMatrizDistancias(
    origens: Coordenadas[],
    destinos: Coordenadas[]
  ): Promise<number[][] | null> {
    try {
      const response = await googleMapsClient.distancematrix({
        params: {
          origins: origens,
          destinations: destinos,
          key: GOOGLE_MAPS_API_KEY!,
        },
      });

      const matriz: number[][] = [];
      
      response.data.rows.forEach((row, i) => {
        matriz[i] = [];
        row.elements.forEach((element, j) => {
          if (element.status === 'OK') {
            matriz[i][j] = element.distance?.value || 0;
          } else {
            matriz[i][j] = Infinity;
          }
        });
      });

      return matriz;
    } catch (error) {
      console.error('Erro ao calcular matriz de distâncias:', error);
      return null;
    }
  }

  // Obter URL do Google Maps para visualização da rota
  gerarUrlRota(pontos: Coordenadas[]): string {
    if (pontos.length < 2) return '';

    const origem = pontos[0];
    const destino = pontos[pontos.length - 1];
    const waypoints = pontos.slice(1, -1);

    let url = `https://www.google.com/maps/dir/${origem.lat},${origem.lng}`;
    
    waypoints.forEach(point => {
      url += `/${point.lat},${point.lng}`;
    });
    
    url += `/${destino.lat},${destino.lng}`;
    
    return url;
  }
}

export const googleMapsService = new GoogleMapsService();