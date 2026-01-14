import axios from "axios";
import "./assets/style.css";
import { useState } from "react";
const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

//建立表單元件
function App() {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [isAuth, setIsAuth] = useState(false);
  //產品列表
  const [products, setProducts] = useState([]);
  const [tempProducts, setTempProducts] = useState();
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((preData) => ({
      ...preData,
      [name]: value
    }));
  };
  //取得產品列表
  const getProducts = async () => {
    try {
      const response = await axios.get(`${API_BASE}/api/${API_PATH}/admin/products`);
      //  console.log('產品列表', response.data.products);
      setProducts(response.data.products);
    } catch (error) {
      console.error(error.response);
    }
  }

  //送出表單
  const onSubmit = async (e) => {
    try {
      e.preventDefault();
      const response = await axios.post(`${API_BASE}/admin/signin`, formData);
      // console.log('登入成功', response.data);
      const { token, expired } = response.data;
      document.cookie = `hexToken=${token}; expires=${new Date(expired)};`;
      axios.defaults.headers.common['Authorization'] = token;
      //取得產品列表
      getProducts();
      setIsAuth(true);
    } catch (error) {
      setIsAuth(false);
      console.error('登入失敗', error.response);

    }
  }

  //確認是否登入
  const checkLogin = async () => {
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("hexToken="))
        ?.split("=")[1];
      axios.defaults.headers.common['Authorization'] = token;
      const response = await axios.post(`${API_BASE}/api/user/check`);
      console.log('已登入', response.data);
    } catch (error) {
      console.error(error.response?.data.message);
    }
  }



  return (
    <>
      {!isAuth ? (
        <div className='container login'>
          <h1>請先登入</h1>
          <form className="form-floating" onSubmit={(e) =>
            onSubmit(e)
          }>
            <div className="form-floating mb-3">
              <input type="email" className="form-control" name="username" placeholder="name@example.com" value={formData.username} onChange={(e) => handleInputChange(e)} />
              <label htmlFor="fusername">Email address</label>
            </div>
            <div className="form-floating">
              <input type="password" className="form-control" name="password" placeholder="Password" value={formData.password} onChange={(e) => handleInputChange(e)} />
              <label htmlFor="password">Password</label>
            </div>
            <button type="submit" className="btn btn-primary w-100 mt-3">登入</button>
          </form>
        </div >) : (
        <div className="container">

          <div className="row mt-3 mx-3">
            {/* 功能按鈕 */}
            <div><button
              className="btn btn-danger mb-5"
              type="button"
              style={{ width: "150px", height: "40px" }}
              onClick={() => { checkLogin() }

              }
            >
              確認是否登入
            </button></div>

            <div className="col-md-6"><h2>產品列表</h2> <table className="table table-hover">
              <thead >
                <tr >
                  <th scope="col" className="text-success" >產品名稱</th>
                  <th scope="col" className="text-success">原價</th>
                  <th scope="col" className="text-success">售價</th>
                  <th scope="col" className="text-success">是否啟用</th>
                  <th scope="col" className="text-success">查看細節</th>
                </tr>
              </thead>
              <tbody>
                {
                  products.map(product => (
                    <tr key={product.id}>
                      <td>{product.title}</td>
                      <td>{product.origin_price}</td>
                      <td>{product.price}</td>
                      <td>{product.is_enabled ? "啟用" : "未啟用"}</td>
                      <td>
                        <button className=" btn btn-primary btn-sm" onClick={() => setTempProducts(product)}>查看</button>
                      </td>
                    </tr>
                  ))
                }

              </tbody>
            </table></div>

            <div className="col-md-6"><h2>產品明細</h2>
              {tempProducts ? (<div className="card shadow-sm border-0" >
                <img src={tempProducts.imageUrl} className="card-img-top" alt="主圖" style={{ height: "320px", objectFit: "cover" }} />
                <div className="card-body">
                  <h5 className="card-title">{tempProducts.title}</h5>
                  <p className="card-text">商品描述：{tempProducts.description}</p>
                  <p className="card-text">商品內容：{tempProducts.content}</p>
                  <div className="card-text">
                    <del className="text-secondary">{tempProducts.origin_price}元/</del>
                    <span className="text-danger fw-bold fs-5">
                      {tempProducts.price} 元  </span>
                  </div>
                  <h6 className="card-title mt-2">更多圖片</h6>
                  <div className="d-flex flex-wrap">
                    {
                      tempProducts.imagesUrl?.map((url, index) => (url && (
                        <img
                          key={index}
                          src={url}
                          style={{
                            width: "96px",
                            height: "96px",
                            objectFit: "cover", marginRight: "5px"
                          }}
                        />)
                      ))
                    }
                  </div>
                </div>
              </div>) : <p>請選擇商品</p>}
            </div>

          </div>
        </div>

      )
      }


    </>
  );
}

export default App
