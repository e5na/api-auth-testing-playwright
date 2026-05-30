import { APIRequestContext, expect } from '@playwright/test'
import { Login } from '../../dto/login-dto'
import { baseUrl, loginEndpoint, ordersEndpoint } from '../auth.spec'
import { StatusCodes } from 'http-status-codes'
import { OrderSchema } from '../../contracts/order-contract'

export async function fetchJwt(request: APIRequestContext, login: Login): Promise<string> {
  const authResponse = await request.post(baseUrl + loginEndpoint, {
    data: login,
  })
  if (authResponse.status() !== StatusCodes.OK) {
    throw new Error(`Authorization failed. Status: ${authResponse.status()}`)
  }
  return await authResponse.text()
}

export async function createOrder(request: APIRequestContext, jwt: string): Promise<number> {
  const response = await request.post(baseUrl + ordersEndpoint, {
    data: {
      status: 'OPEN',
      courierId: 0,
      customerName: 'Marko',
      customerPhone: '5544221133',
      comment: 'Hello',
      id: 0,
    },
    headers: {
      Authorization: `Bearer ${jwt}`,
    },
  })
  expect(response.status()).toBe(StatusCodes.OK)
  const responseBody = await response.json()
  // Validate response against schema
  OrderSchema.parse(responseBody)
  return responseBody.id
}

export async function deleteOrder(
  request: APIRequestContext,
  orderId: number,
  jwt: string,
): Promise<number> {
  const response = await request.delete(baseUrl + ordersEndpoint + '/' + orderId, {
    headers: {
      Authorization: `Bearer ${jwt}`,
    },
  })

  return response.status()
}
