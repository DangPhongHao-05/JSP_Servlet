package controller;

import com.google.gson.Gson;
import dao.PostDAO;
import model.Post;
import model.User;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.util.List;

@WebServlet("/api/posts")
public class PostApiServlet extends HttpServlet {

    private PostDAO postDAO;

    @Override
    public void init() throws ServletException {
        postDAO = new PostDAO();
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws IOException {

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        HttpSession session = request.getSession();
        User user = (User) session.getAttribute("user");

        // ❌ chưa login
        if (user == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("{\"error\":\"not logged in\"}");
            return;
        }

        // ===================== PAGE PARAM =====================
        int page = 1;
        int pageSize = 2;

        try {
            String pageParam = request.getParameter("page");
            if (pageParam != null) {
                page = Integer.parseInt(pageParam);
                if (page < 1) page = 1;
            }
        } catch (NumberFormatException e) {
            page = 1;
        }

        // ===================== GET FEED =====================
        List<Post> posts = postDAO.getFeedPosts(
                user.getId(),
                page,
                pageSize
        );

        // ===================== JSON RESPONSE =====================
        Gson gson = new Gson();
        String json = gson.toJson(posts);

        response.getWriter().write(json);
    }
}