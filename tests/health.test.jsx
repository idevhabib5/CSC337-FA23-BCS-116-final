/** @jest-environment node */
import {GET} from '../app/api/health/route'
test('An unreachable dependency returns 503',async()=>{
 const call=jest.spyOn(global,'fetch').mockRejectedValueOnce(new Error('Unreachable'))
 try{
 const response=await GET(new Request('http://localhost/api/health'))
 expect(response.status).toBe(503)
 expect((await response.json()).dependencies.api).toBe('down')
 }finally{call.mockRestore()}
})
