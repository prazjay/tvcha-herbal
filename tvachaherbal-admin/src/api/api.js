import * as http from './apiHttp'
import * as mock from './staticApiMock'

const USE_STATIC = process.env.REACT_APP_STATIC_SITE === 'true'
const impl = USE_STATIC ? mock : http

export const api = impl.api
export const uploadImage = impl.uploadImage
export const getOrders = impl.getOrders
export const getHeroPosters = impl.getHeroPosters
export const getProducts = impl.getProducts
export default impl.default
