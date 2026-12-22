# Greenlist (a full-stack solution)

Greenlist is an official registry, directory, and forum for designers and brands to find suppliers of green materials, as well as be a major networking vessel for material reclaim.

## **Developers**

- [**Aransa Garcia**](https://github.com/aransagarcia) (Program Manager)
- [**Joseph P. Pasaoa**](https://github.com/joseph-p-pasaoa) (Tech Lead)
- [**Kathy Puma**](https://github.com/KathyPuma) (PR Review)
- [**Sergio Salama**](https://github.com/cohen-salama) (UX/UI)

## * [Pursuit](https://www.pursuit.org/about-us) 6.2 Hackathon's **MOST IMPACTFUL AWARD Winner** *

![screen capture of Welcome page](./docs/readme/screencap_reclaims.jpg)



Designers, especially independent and small designers, lack a centralized resource to find, research, and even discover eco-friendly sustainable materials they can use.

Greenlist can be implemented sooner rather than later into the fashion ecosystem and it would fill a large gap in the workflow of independent designers and small businesses.

---

### _Table of Contents_

- [Technologies Implemented](#i-technologies-implemented)
- [Setup](#ii-setup)
- [Developer's To Dos](#iii-developers-to-dos)
- [Frontend Wireframes](#iv-frontend-wireframes)
- [Database Schema](#v-database-schema)
- [Server Endpoints](#vi-server-endpoints)
- [Presentation Slides](#vii-presentation-slides)

### Instructional Team

- **LEAD Instructor:** [Alejandro Franco](https://github.com/alejo4373)
- **IA:** [Jung Rae Jang](https://github.com/jungraejang)
- **IA:** [Wynter Reid](https://github.com/wynterreid)
- **Program Manager:** [Dessa Shepherd](https://www.linkedin.com/in/dessa-shepherd-7a55b374/)
- **Mentor:** [Robert Abreu](http://www.fiveeightyeight.com/)
- **Uber Tech Advisor:** [Prateek Arora](https://www.linkedin.com/in/arora-prateek/)

### Industry Advisors

- Percy Hicks -- [EclecticLifestyleByPercyHicks (Instagram)](https://www.instagram.com/eclecticlifestylesbypercyhicks)
- Isabella Montoya Paz -- [PazLifestyle](https://www.pazlifestyle.com/)
- Van Tran -- [Van Tran | Sport Elle Inc](https://www.linkedin.com/in/van-tran-ny/)
- Lisa Vastola -- [Lisa Vastola | Republic Clothing Group](https://www.linkedin.com/in/lisa-vastola-8371431b/)

---

## Project History

The team built this app for the hackathon in 2020. That code is preserved at the [`original-2020`](https://github.com/joseph-p-pasaoa/greenlist__FSWeb/tree/original-2020) tag.

In 2026, Joseph P. Pasaoa updated the tools and fixed security problems. The design and features are still the team's work.

- **Tools:** Create React App was replaced by Vite, and React, Express, Bootstrap and Node.js were upgraded.
- **Passwords:** they are stored as scrypt hashes and are never sent back to the browser.
- **Logins:** the server now sets a signed cookie, and only a logged in creator can change their own profile and posts.
- **Uploads:** only JPEG, PNG, GIF and WebP images up to 5 MB are saved, under generated names.
- **Unused routes:** supplier accounts were never built, so the routes that change suppliers, products or single photos now refuse requests.

This is a demo to run on your own machine. It has no rate limiting, and it is not hardened for public hosting.

---

## Developers' Notes

## **I. Technologies Implemented**

+ PostgreSQL
+ Express.js 5
+ React 19
+ React/Redux 9
+ Redux 5
+ React Router Web 5
+ Pg-promise 12
+ Axios 1
+ Bootstrap 5 and React Bootstrap 2
+ Multer 2
+ Node.js 24
+ Vite
+ JavaScript ES2015+
+ CSS3
+ HTML5
+ Git / Github

## **II. Setup**

You need Node.js 24 or newer and a local PostgreSQL server.

+ To run **GREENLIST**, first instantiate and seed the PostgresQL database from the root. This drops and recreates `greenlist_registry_db`:
  ```
  $ psql -d postgres -f backend/database/greenlist_registry_db.sql
  ```

+ Second, install and run the backend locally using npm:
  ```
  $ cd backend
  $ npm install
  $ npm start
  ```

+ And lastly in a second instance, install and run the frontend locally using npm:
  ```
  $ cd frontend
  $ npm install
  $ npm start
  ```

+ **GREENLIST** will then be found in browser at: 

  http://localhost:12000/

+ Demo login: `EmilyS` with password `123`.

+ Run `npm test` in `frontend` or `backend`. The backend tests write to the database, so seed it again afterwards. Set `COOKIE_SECRET` if logins should survive a server restart.

## **III. Developers' To Dos**

+ Materials Research Dashboard
+ Styling Consistency
+ Mobile Device Responsiveness
+ Further Bootstrap Integration

## **IV. Frontend Wireframes**

[Wireframes PDF](./docs/readme/wireframes.pdf)

---

## **V. Database Schema**

![database schema](./docs/readme/database-schema.png)

  - **Creators**
    - id
    - username - _Unique, Not Null_
    - firstname - _Not Null_
    - lastname - _Not Null_
    - password - _Not Null_
    - about
    - avatar_url
    - phone_number
    - email - _Unique, Not Null_
    - website_url
    - address

  - **Resourcers**
    - id
    - company - _Unique, Not Null_
    - password - _Not Null_
    - about
    - avatar_url
    - phone_number
    - email - _Unique, Not Null_
    - website_url
    - address

  - **Materials**
    - id
    - name - _Not Null_
    - description - _Not Null_
    - photo_url

  - **Products**
    - id
    - name - _Not Null_
    - body - _Not Null_
    - resourcers_id - _References Resourcers + On Delete Cascade_
    - material_id - _References Materials_

  - **Reclaims**
    - id
    - name - _Not Null_
    - quantity_num - _Not Null_
    - quantity_label - _Not Null_
    - time_created
    - body - _Not Null_
    - composition - _Not Null_
    - creator_id - _References Creators + On Delete Cascade_
    - is_need - _Boolean_

  - **Photos**
    - id
    - photo_url - _Not Null_
    - reclaim_id - _References Reclaims + On Delete Cascade_

---

## **VI. Server Endpoints**

`POST /creators/auth` logs in and `POST /creators/logout` logs out. Editing a creator and adding or deleting a reclaim need a login. All `POST`, `PATCH` and `DELETE` routes for resourcers, products and photos return `403`.

- **Creators**

  | Method | Endpoint        | Description              | Body Data                                                                                                         |
  | ------ | --------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------- |
  | GET    | `/creators`     | Get all creators         | n/a                                                                                                               |
  | GET    | `/creators/:id` | Get single creator by id | n/a                                                                                                               |
  | POST   | `/creators/add`    | Add new creator          | `username`, `firstname`, `lastname`, `password`, `avatar_url`, `phone_number`, `address`, `email`, `website_url`, `about` |
  | PATCH | `/creators/edit`    | Update creator Info      | `username`, `firstname`, `lastname`, `password`, `avatar_url`, `phone_number`, `address`, `email`, `website_url`, `about`  |

* **Resourcers** 

  | Method | Endpoint         | Description                | Body Data                                                                                    |
  | ------ | ---------------- | -------------------------- | -------------------------------------------------------------------------------------------- |
  | GET    | `/resourcers`     | Get all resourcers          | n/a                                                                                          |
  | GET    | `/resourcers/:id` | Get single resourcer by id | n/a                                                                                          |
  | POST   | `/resourcers/add`    | Add new resourcers          | `company_name`, `avatar_url`, `about`, `password`, `phone_number`, `address`, `email`, `website_url` |
  | PATCH | `/resourcers/edit`    | Update creator Info        | `username`, `avatar_url`, `about`, `phone_number`, `address`, `email`, `website_url`, `about`       |

- **Products**

  | Method | Endpoint                   | Description                  | BodyData                                      |
  | ------ | -------------------------- | ---------------------------- | --------------------------------------------- |
  | GET    | `/products`                | Get all products             | n/a                                           |
  | GET    | `/products/:resourcer_id` | Get product by resourcer ID | n/a                                           |
  | POST   | `/products/add`                | ADD new Product              | `name`, `body`, `resourcer_id`, `material_id` |
  | DELETE | `/products/delete/:id`            | Delete single product by ID  | n/a                                           |

- **Reclaims**

  | Method | Endpoint                   | Description                  | BodyData                                                         |
  | ------ | -------------------------- | ---------------------------- | ---------------------------------------------------------------- |
  | GET    | `/reclaims`                | Get all reclaims             | n/a                                                              |
  | GET    | `/reclaims/:resourcer_id` | Add new reclaim              | n/a                                                              |
  | POST   | `/reclaims/add`                | ADD new reclaim              | `name`, `body`, `composition`,  `quantity_num`, `quantity_label`, `time_created`, `creator_id`, `is_need` |
  | DELETE | `/reclaims/delete/:id`            | Delete reclaim product by ID | n/a                                                              |

* **Materials**

  | Method | Endpoint         | Description       | Body Data |
  | ------ | ---------------- | ----------------- | --------- |
  | GET    | `/materials`     | Get all materials | n/a       |
  | GET    | `/materials/:id` | get all by ID     | n/a       |

* **Photos**
​
  | Method | Endpoint              | Description           | Body Data |
  | ------ | --------------------- | --------------------- | --------- |
  | GET    | `/photos`             | Get all photos        | n/a       |
  | GET    | `/photos/:reclaim_id` | Get all by reclaim_id | n/a       |
  | POST   | `/photos/add/`        | Add new photo         | `photo_url`, `reclaim_id` |
  | DELETE | `/photos/delete/:id`         | Delete photo          | n/a       |

---

## **VII. Presentation Slides**

[Presentation PDF](./docs/readme/Greenlist-Pursuit_Hackathon_Presentation.pdf)


---
---

**_Note: Archived Frontend Repo_** - This repo was formerly only the backend repo before we combined both front and back into one. The original, now archived, front end repo can be found at: [greenlistRegistry_front__Web (archived)](https://github.com/joseph-p-pasaoa/greenlistRegistry_front__Web).