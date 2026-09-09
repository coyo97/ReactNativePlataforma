import {
  get,
} from "../api";

import getEnvVariables from "../../config/configEnvs";

import {
  CAREERS,
} from "../routes/careerRoutes";

import type {
  PublicationCareer,
} from "../../types/publication";

const {
  HOST,
  SERVICE,
} = getEnvVariables();

const url = (
  path: string
): string =>
  `${HOST}${SERVICE}${path}`;

type CareersResponse = {
  careers?: PublicationCareer[];
};

export async function listCareers(): Promise<
  PublicationCareer[]
> {
  const response =
    await get<CareersResponse>(
      url(CAREERS)
    );

  return response.careers ?? [];
}

export async function listMyCareers(): Promise<
  PublicationCareer[]
> {
  const response =
    await get<CareersResponse>(
      url(CAREERS),

      {
        scope: "my",
      }
    );

  return response.careers ?? [];
}

/*
 * Alias para mantener compatibilidad
 * con el nombre utilizado en el web.
 */
export const fetchCareers =
  listCareers;


